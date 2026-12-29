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
        className="flex h-screen overflow-hidden bg-[var(--erp-canvas)] text-slate-900"
      >
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <AppTopbar />
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <main className="mx-auto w-full max-w-6xl px-6 py-7">
              {children}
            </main>
          </div>
        </div>
        <CommandPalette />
      </div>
    </ProtectedRoute>
  );
}
