import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import type { RequestClientContext } from './auth.types';
import { TokenService } from './token.service';

export interface IssuedSession {
  sessionId: string;
  rawRefreshToken: string;
  expiresAt: Date;
}

@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly tokenService: TokenService,
  ) {}

  async createSession(
    userId: string,
    context: RequestClientContext,
    familyId?: string,
  ): Promise<IssuedSession> {
    const { rawToken, tokenHash, expiresAt } = this.tokenService.generateRefreshToken();
    const session = await this.prisma.refreshSession.create({
      data: {
        userId,
        familyId: familyId ?? randomUUID(),
        tokenHash,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        expiresAt,
      },
    });

    return {
      sessionId: session.id,
      rawRefreshToken: rawToken,
      expiresAt,
    };
  }

  async rotateSession(
    rawRefreshToken: string,
    context: RequestClientContext,
  ): Promise<{ userId: string; issued: IssuedSession }> {
    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    const existing = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    });

    if (!existing) {
      throw new UnauthorizedException('Invalid refresh session.');
    }

    if (existing.revokedAt !== null) {
      await this.revokeSessionFamily(existing.familyId);
      throw new UnauthorizedException('Session token reuse detected. Please sign in again.');
    }

    if (existing.expiresAt.getTime() <= Date.now()) {
      await this.revokeSessionById(existing.id, existing.expiresAt);
      throw new UnauthorizedException('Refresh session has expired.');
    }

    const issued = await this.createSession(existing.userId, context, existing.familyId);

    await this.prisma.refreshSession.update({
      where: { id: existing.id },
      data: {
        revokedAt: new Date(),
        replacedById: issued.sessionId,
      },
    });

    const ttlSeconds = Math.max(
      1,
      Math.floor((existing.expiresAt.getTime() - Date.now()) / 1000),
    );
    await this.redis.markSessionRevoked(existing.id, ttlSeconds);

    return { userId: existing.userId, issued };
  }

  async revokeByRawToken(rawRefreshToken: string): Promise<void> {
    const tokenHash = this.tokenService.hashRefreshToken(rawRefreshToken);
    const existing = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    });
    if (!existing || existing.revokedAt !== null) {
      return;
    }
    await this.revokeSessionById(existing.id, existing.expiresAt);
  }

  async revokeSessionById(sessionId: string, expiresAt?: Date): Promise<void> {
    await this.prisma.refreshSession.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    const ttlSeconds = expiresAt
      ? Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000))
      : 900;
    await this.redis.markSessionRevoked(sessionId, ttlSeconds);
  }

  async revokeAllForUser(userId: string): Promise<number> {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
      select: { tokenVersion: true },
    });

    await this.prisma.refreshSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await this.redis.setUserTokenVersion(userId, updatedUser.tokenVersion);
    return updatedUser.tokenVersion;
  }

  private async revokeSessionFamily(familyId: string): Promise<void> {
    const sessions = await this.prisma.refreshSession.findMany({
      where: { familyId, revokedAt: null },
      select: { id: true, expiresAt: true },
    });

    await this.prisma.refreshSession.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await Promise.all(
      sessions.map((session) => {
        const ttl = Math.max(
          1,
          Math.floor((session.expiresAt.getTime() - Date.now()) / 1000),
        );
        return this.redis.markSessionRevoked(session.id, ttl);
      }),
    );
  }
}
