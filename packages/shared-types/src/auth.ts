import type { PermissionKey } from './permissions';
import type { SystemRolePreset } from './enums';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  rolePreset: SystemRolePreset;
  permissions: PermissionKey[];
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  user: AuthUser;
}

export interface UpdateProfileRequest {
  fullName?: string;
  phone?: string | null;
  department?: string | null;
  designation?: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserSessionItem {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface AuditLogItem {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  before: unknown;
  after: unknown;
  createdAt: string;
}
