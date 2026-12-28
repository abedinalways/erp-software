'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, LogOut, PanelLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLogoutMutation } from '@/store/api/auth.api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCommandPaletteOpen, toggleSidebar } from '@/store/slices/ui.slice';
import { ROUTE_TITLES } from './nav-config';

export function AppTopbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();
  const currentTitle = ROUTE_TITLES[pathname] ?? 'Workspace';

  async function handleSignOut() {
    await logout();
    router.replace('/login');
  }

  return (
    <header className="flex h-15 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle navigation sidebar"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-slate-400">ExpoTrims</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          <span className="font-semibold text-slate-900">{currentTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(setCommandPaletteOpen(true))}
          className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 hover:border-slate-300 hover:text-slate-800 sm:inline-flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Quick jump...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
            Ctrl K
          </kbd>
        </button>

        {user && (
          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-slate-900">{user.fullName}</p>
            <p className="text-[11px] text-slate-500">
              {user.rolePreset.replace('_', ' ')}
            </p>
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          isLoading={isLoading}
          onClick={() => void handleSignOut()}
          className="px-3 py-1.5 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>
    </header>
  );
}
