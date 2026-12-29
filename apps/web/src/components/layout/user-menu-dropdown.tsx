'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, LogOut, Settings, UserCog } from 'lucide-react';
import { useLogoutMutation } from '@/store/api/auth.api';
import { useAppSelector } from '@/store/hooks';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function UserMenuDropdown() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);
  const [logout] = useLogoutMutation();

  if (!user) return null;

  async function handleSignOut() {
    setOpen(false);
    await logout();
    router.replace('/login');
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-slate-100"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--erp-accent-soft)] text-xs font-bold text-[var(--erp-accent)]">
          {getInitials(user.fullName)}
        </div>
        <div className="hidden md:block">
          <p className="text-xs font-semibold leading-tight text-slate-900">
            {user.fullName}
          </p>
          <p className="text-[11px] leading-tight text-slate-500">
            {user.rolePreset.replace(/_/g, ' ')}
          </p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg">
            <div className="border-b border-slate-100 px-3 py-2">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-slate-500">{user.email}</p>
            </div>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <UserCog className="h-4 w-4 text-slate-500" />
              Account &amp; Security
            </Link>
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              Organization Settings
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-t border-slate-100 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
