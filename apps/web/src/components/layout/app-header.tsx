'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLogoutMutation } from '@/store/api/auth.api';
import { useAppSelector } from '@/store/hooks';

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();

  async function handleSignOut() {
    await logout();
    router.replace('/login');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--erp-accent)] text-xs font-bold text-white">
              ET
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">ExpoTrims ERP</p>
              <p className="text-xs text-slate-500">ExpoTrims House</p>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                pathname === '/'
                  ? 'bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <LayoutDashboard className="h-4 w-4" />
              Workspace
            </Link>
            <Link
              href="/profile"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                pathname === '/profile'
                  ? 'bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <UserCog className="h-4 w-4" />
              Account &amp; Security
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900">{user.fullName}</p>
              <p className="text-xs text-slate-500">{user.rolePreset.replace('_', ' ')}</p>
            </div>
          )}
          <Button
            type="button"
            variant="secondary"
            isLoading={isLoading}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
}
