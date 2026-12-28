'use client';

import type { ReactNode } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAppSelector } from '@/store/hooks';
import { AppSidebar } from './app-sidebar';
import { AppTopbar } from './app-topbar';
import { CommandPalette } from './command-palette';

export function ErpShell({ children }: { children: ReactNode }) {
  const skin = useAppSelector((state) => state.ui.skin);

  return (
    <ProtectedRoute>
      <div
        data-skin={skin}
        className="flex min-h-screen bg-[var(--erp-canvas)] text-slate-900"
      >
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppTopbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-7">
            {children}
          </main>
        </div>
        <CommandPalette />
      </div>
    </ProtectedRoute>
  );
}
