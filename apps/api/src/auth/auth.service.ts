import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type {
  AuthTokenResponse,
  AuthUser,
  SystemRolePreset,
  UserSessionItem,
} from '@expotrims/shared-types';
import type { User } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import type { RequestClientContext } from './auth.types';
import type { ChangePasswordDto } from './dto/change-password.dto';
import type { LoginDto } from './dto/login.dto';
import type { UpdateProfileDto } from './dto/update-profile.dto';
import { PasswordService } from './password.service';
import { resolveUserPermissions } from './permission-resolver';
import { SessionService, type IssuedSession } from './session.service';
import { TokenService } from './token.service';

export interface AuthExecutionResult {
  payload: AuthTokenResponse;
  issuedSession: IssuedSession;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
    private readonly auditService: AuditService,
  ) {}

  async login(
    dto: LoginDto,
    context: RequestClientContext,
  ): Promise<AuthExecutionResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || user.deletedAt !== null) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordMatches = await this.passwordService.verify(
      user.passwordHash,
      dto.password,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    this.assertUserCanSignIn(user);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const issuedSession = await this.sessionService.createSession(
      updatedUser.id,
      context,
    );
    const accessToken = await this.issueAccessToken(
      updatedUser,
      issuedSession.sessionId,
    );

    await this.auditService.record({
      actorId: updatedUser.id,
      actorEmail: updatedUser.email,
      action: 'AUTH_LOGIN',
      entityType: 'User',
      entityId: updatedUser.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return {
      payload: {
        accessToken,
        user: this.toAuthUser(updatedUser),
      },
      issuedSession,
    };
  }

  async refresh(
    rawRefreshToken: string | undefined,
    context: RequestClientContext,
  ): Promise<AuthExecutionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is missing.');
    }

    const { userId, issued } = await this.sessionService.rotateSession(
      rawRefreshToken,
      context,
    );

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.deletedAt !== null) {
      throw new UnauthorizedException('Account no longer exists.');
    }

    this.assertUserCanSignIn(user);

    const accessToken = await this.issueAccessToken(user, issued.sessionId);

    return {
      payload: {
        accessToken,
        user: this.toAuthUser(user),
      },
      issuedSession: issued,
    };
  }

  async logout(
    rawRefreshToken: string | undefined,
    actor: { userId: string; email: string; sessionId: string } | undefined,
    context: RequestClientContext,
  ): Promise<{ loggedOut: true }> {
    if (rawRefreshToken) {
      await this.sessionService.revokeByRawToken(rawRefreshToken);
    } else if (actor?.sessionId) {
      await this.sessionService.revokeSessionById(actor.sessionId);
    }

    if (actor) {
      await this.auditService.record({
        actorId: actor.userId,
        actorEmail: actor.email,
        action: 'AUTH_LOGOUT',
        entityType: 'User',
        entityId: actor.userId,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
    }

    return { loggedOut: true };
  }

  async logoutAll(
    userId: string,
    email: string,
    context: RequestClientContext,
  ): Promise<{ loggedOutAll: true }> {
    await this.sessionService.revokeAllForUser(userId);
    await this.auditService.record({
      actorId: userId,
      actorEmail: email,
      action: 'AUTH_LOGOUT_ALL',
      entityType: 'User',
      entityId: userId,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
    return { loggedOutAll: true };
  }

  async getMe(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found.');
    }
    return this.toAuthUser(user);
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
    context: RequestClientContext,
  ): Promise<AuthUser> {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existing || existing.deletedAt !== null) {
      throw new NotFoundException('User not found.');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.department !== undefined ? { department: dto.department } : {}),
        ...(dto.designation !== undefined ? { designation: dto.designation } : {}),
      },
    });

    await this.auditService.record({
      actorId: updated.id,
      actorEmail: updated.email,
      action: 'PROFILE_UPDATE',
      entityType: 'User',
      entityId: updated.id,
      before: {
        fullName: existing.fullName,
        phone: existing.phone,
        department: existing.department,
        designation: existing.designation,
      },
      after: {
        fullName: updated.fullName,
        phone: updated.phone,
        department: updated.department,
        designation: updated.designation,
      },
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return this.toAuthUser(updated);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    context: RequestClientContext,
  ): Promise<{ passwordChanged: true }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || user.deletedAt !== null) {
      throw new NotFoundException('User not found.');
    }

    const isCurrentValid = await this.passwordService.verify(
      user.passwordHash,
      dto.currentPassword,
    );
    if (!isCurrentValid) {
      throw new BadRequestException('Current password is incorrect.');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from the current password.',
      );
    }

    const nextHash = await this.passwordService.hash(dto.newPassword);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: nextHash },
    });

    await this.sessionService.revokeAllForUser(userId);

    await this.auditService.record({
      actorId: user.id,
      actorEmail: user.email,
      action: 'PASSWORD_CHANGE',
      entityType: 'User',
      entityId: user.id,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    return { passwordChanged: true };
  }

  async listSessions(
    userId: string,
    currentSessionId: string,
  ): Promise<UserSessionItem[]> {
    const sessions = await this.prisma.refreshSession.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sessions.map((session) => ({
      id: session.id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      isCurrent: session.id === currentSessionId,
    }));
  }

  async revokeSession(
    userId: string,
    sessionId: string,
  ): Promise<{ revoked: true }> {
    const session = await this.prisma.refreshSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) {
      throw new NotFoundException('Session not found.');
    }

    await this.sessionService.revokeSessionById(session.id, session.expiresAt);
    return { revoked: true };
  }

  private assertUserCanSignIn(user: User): void {
    if (user.isBlocked) {
      throw new ForbiddenException(
        'This account has been blocked. Contact your administrator.',
      );
    }
    if (!user.isActive) {
      throw new ForbiddenException(
        'This account is inactive. Contact your administrator.',
      );
    }
  }

  private issueAccessToken(user: User, sessionId: string): Promise<string> {
    return this.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      rolePreset: user.rolePreset as SystemRolePreset,
      sessionId,
      tokenVersion: user.tokenVersion,
    });
  }

  private toAuthUser(user: User): AuthUser {
    const rolePreset = user.rolePreset as SystemRolePreset;
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      department: user.department,
      designation: user.designation,
      rolePreset,
      permissions: resolveUserPermissions(rolePreset, user.customPermissions),
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    };
  }
}
