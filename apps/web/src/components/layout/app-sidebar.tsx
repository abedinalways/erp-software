'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { ERP_NAV_GROUPS } from './nav-config';

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const user = useAppSelector((state) => state.auth.user);
  const granted = new Set(user?.permissions ?? []);

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-slate-200 bg-white transition-all duration-200',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      <div className="flex h-15 items-center gap-2.5 border-b border-slate-200 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--erp-accent)] text-xs font-bold text-white">
          ET
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              ExpoTrims ERP
            </p>
            <p className="truncate text-xs text-slate-500">ExpoTrims House</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {ERP_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) =>
              !item.permission ||
              user?.rolePreset === 'SUPER_ADMIN' ||
              granted.has(item.permission),
          );

          if (visibleItems.length === 0) {
            return null;
          }

          return (
            <div key={group.title} className="space-y-1">
              {!collapsed && (
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
