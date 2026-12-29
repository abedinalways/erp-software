'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { ERP_NAV_GROUPS } from './nav-config';

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const user = useAppSelector((state) => state.auth.user);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const granted = new Set(user?.permissions ?? []);

  function toggleGroup(title: string) {
    setClosedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <aside
      className={cn(
        'flex h-full shrink-0 flex-col overflow-hidden border-r border-slate-200/80 bg-white transition-all duration-200',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--erp-accent)] text-xs font-bold tracking-wider text-white shadow-xs">
          ET
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold tracking-tight text-slate-900">
              ExpoTrims ERP
            </p>
            <p className="truncate text-[11px] font-medium text-slate-400">
              ExpoTrims House
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-4">
        {ERP_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) =>
              !item.permission ||
              user?.rolePreset === 'SUPER_ADMIN' ||
              granted.has(item.permission),
          );
          if (visibleItems.length === 0) return null;

          const isClosed = !collapsed && Boolean(closedGroups[group.title]);

          return (
            <div key={group.title} className="space-y-1">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="flex w-full items-center justify-between px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-400 hover:text-slate-600"
                >
                  <span>{group.title}</span>
                  {isClosed ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}

              {!isClosed &&
                visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all',
                        active
                          ? 'bg-[var(--erp-accent-soft)] font-semibold text-[var(--erp-accent)]'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                      )}
                    >
                      <Icon className="h-[17px] w-[17px] shrink-0" />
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
