import { SetMetadata } from '@nestjs/common';
import type { PermissionKey } from '@expotrims/shared-types';

export const PERMISSIONS_META_KEY = 'expotrims:permissions';

export const RequirePermissions = (...permissions: PermissionKey[]) =>
  SetMetadata(PERMISSIONS_META_KEY, permissions);
