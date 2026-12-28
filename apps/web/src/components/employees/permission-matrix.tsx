'use client';

import {
  ALL_PERMISSIONS,
  ROLE_PRESET_PERMISSIONS,
  type PermissionKey,
  type SystemRolePreset,
} from '@expotrims/shared-types';

interface PermissionMatrixProps {
  rolePreset: SystemRolePreset;
  customPermissions: readonly PermissionKey[];
  onChange: (nextCustom: PermissionKey[]) => void;
}

const PERMISSION_GROUPS = Array.from(
  ALL_PERMISSIONS.reduce((map, permission) => {
    const [prefix] = permission.split('.');
    const groupKey = prefix ?? 'general';
    const current = map.get(groupKey) ?? [];
    current.push(permission);
    map.set(groupKey, current);
    return map;
  }, new Map<string, PermissionKey[]>()),
);

function formatLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function PermissionMatrix({
  rolePreset,
  customPermissions,
  onChange,
}: PermissionMatrixProps) {
  const presetSet = new Set(ROLE_PRESET_PERMISSIONS[rolePreset] ?? []);
  const customSet = new Set(customPermissions);

  function togglePermission(permission: PermissionKey) {
    if (presetSet.has(permission)) {
      return;
    }
    const next = new Set(customSet);
    if (next.has(permission)) {
      next.delete(permission);
    } else {
      next.add(permission);
    }
    onChange(Array.from(next));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">
          Permissions ({presetSet.size} from preset + {customSet.size} custom)
        </p>
        <p className="text-xs text-slate-500">
          Preset permissions are locked on; toggle extra grants as needed.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {PERMISSION_GROUPS.map(([group, permissions]) => (
          <div
            key={group}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {formatLabel(group)}
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {permissions.map((permission) => {
                const fromPreset = presetSet.has(permission);
                const checked = fromPreset || customSet.has(permission);
                const actionPart = permission.split('.')[1] ?? permission;
                return (
                  <label
                    key={permission}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-xs hover:bg-white"
                  >
                    <span className="flex items-center gap-2 text-slate-700">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={fromPreset}
                        onChange={() => togglePermission(permission)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[var(--erp-accent)]"
                      />
                      {formatLabel(actionPart)}
                    </span>
                    {fromPreset && (
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        Preset
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
