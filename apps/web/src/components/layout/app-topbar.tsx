'use client';

import { usePathname } from 'next/navigation';
import { ChevronRight, PanelLeft, Search } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { setCommandPaletteOpen, toggleSidebar } from '@/store/slices/ui.slice';
import { ROUTE_TITLES } from './nav-config';
import { UserMenuDropdown } from './user-menu-dropdown';

export function AppTopbar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const currentTitle = ROUTE_TITLES[pathname] ?? 'Workspace';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-6 backdrop-blur-xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle navigation sidebar"
          className="cursor-pointer rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <PanelLeft className="h-[18px] w-[18px]" />
        </button>

        <div className="flex items-center gap-1.5 text-[13px]">
          <span className="font-medium text-slate-400">ExpoTrims ERP</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <span className="font-semibold text-slate-900">{currentTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => dispatch(setCommandPaletteOpen(true))}
          className="hidden w-64 cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white sm:flex"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Search modules...</span>
          </span>
          <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
            ⌘K
          </kbd>
        </button>

        <UserMenuDropdown />
      </div>
    </header>
  );
}
