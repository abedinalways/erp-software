import {
  ALL_PERMISSIONS,
  ROLE_PRESET_PERMISSIONS,
  type PermissionKey,
  type SystemRolePreset,
} from '@expotrims/shared-types';

const VALID_PERMISSION_SET = new Set<string>(ALL_PERMISSIONS);

export function resolveUserPermissions(
  rolePreset: SystemRolePreset,
  customPermissions: readonly string[],
): PermissionKey[] {
  const basePermissions = ROLE_PRESET_PERMISSIONS[rolePreset] ?? [];
  const merged = new Set<PermissionKey>(basePermissions);

  for (const permission of customPermissions) {
    if (VALID_PERMISSION_SET.has(permission)) {
      merged.add(permission as PermissionKey);
    }
  }

  return Array.from(merged);
}
