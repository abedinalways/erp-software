import type { PermissionKey, SystemRolePreset } from '@expotrims/shared-types';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  rolePreset: SystemRolePreset;
  sessionId: string;
  tokenVersion: number;
}

export interface AuthenticatedRequestUser {
  userId: string;
  email: string;
  rolePreset: SystemRolePreset;
  permissions: PermissionKey[];
  sessionId: string;
  tokenVersion: number;
}

export interface RequestClientContext {
  ipAddress: string | null;
  userAgent: string | null;
}

export const REFRESH_COOKIE_NAME = 'expotrims_refresh';
