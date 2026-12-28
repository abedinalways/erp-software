import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { SystemRolePreset } from '@expotrims/shared-types';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import type { AuthenticatedRequestUser } from '../auth.types';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { resolveUserPermissions } from '../permission-resolver';
import { TokenService } from '../token.service';

interface RequestWithUser extends Request {
  user?: AuthenticatedRequestUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication token is required.');
    }

    let payload;
    try {
      payload = await this.tokenService.verifyAccessToken(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }

    const sessionRevoked = await this.redis.isSessionRevoked(payload.sessionId);
    if (sessionRevoked) {
      throw new UnauthorizedException('Session has been revoked.');
    }

    const cachedVersion = await this.redis.getUserTokenVersion(payload.sub);
    if (cachedVersion !== null && cachedVersion !== payload.tokenVersion) {
      throw new UnauthorizedException('Session is no longer valid.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        rolePreset: true,
        customPermissions: true,
        isActive: true,
        isBlocked: true,
        tokenVersion: true,
        deletedAt: true,
      },
    });

    if (
      !user ||
      user.deletedAt !== null ||
      !user.isActive ||
      user.isBlocked ||
      user.tokenVersion !== payload.tokenVersion
    ) {
      throw new UnauthorizedException('User session is no longer active.');
    }

    const rolePreset = user.rolePreset as SystemRolePreset;
    request.user = {
      userId: user.id,
      email: user.email,
      rolePreset,
      permissions: resolveUserPermissions(rolePreset, user.customPermissions),
      sessionId: payload.sessionId,
      tokenVersion: user.tokenVersion,
    };

    return true;
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.slice(7).trim();
    return token.length > 0 ? token : null;
  }
}
