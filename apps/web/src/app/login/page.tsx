'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { LoginBrandPanel } from '@/components/auth/login-brand-panel';
import { LoginForm } from '@/components/auth/login-form';
import { useAppSelector } from '@/store/hooks';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, isInitialized, router]);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <LoginBrandPanel />

      <div className="flex items-center justify-center bg-[var(--erp-canvas)] px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
          <div className="mb-7 space-y-1.5">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--erp-accent)] text-sm font-bold text-white lg:hidden">
              ET
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Sign in to ExpoTrims ERP
            </h1>
            <p className="text-sm text-slate-500">
              Enter your corporate credentials to access your workspace.
            </p>
          </div>

          <LoginForm />

          <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Protected by HttpOnly rotating sessions &amp; RBAC</span>
          </div>
        </div>
      </div>
    </div>
  );
}
