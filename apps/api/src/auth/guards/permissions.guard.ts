import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { PermissionKey } from '@expotrims/shared-types';
import type { Request } from 'express';
import type { AuthenticatedRequestUser } from '../auth.types';
import { PERMISSIONS_META_KEY } from '../decorators/permissions.decorator';

interface RequestWithUser extends Request {
  user?: AuthenticatedRequestUser;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionKey[]>(
      PERMISSIONS_META_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Missing authenticated user context.');
    }

    if (user.rolePreset === 'SUPER_ADMIN') {
      return true;
    }

    const granted = new Set(user.permissions);
    const hasAllRequired = requiredPermissions.every((permission) =>
      granted.has(permission),
    );

    if (!hasAllRequired) {
      throw new ForbiddenException(
        'You do not have permission to perform this action.',
      );
    }

    return true;
  }
}
