'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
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
    <div className="flex min-h-screen items-center justify-center bg-[var(--erp-canvas)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--erp-accent)] text-base font-bold text-white shadow-xs">
            ET
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
            ExpoTrims Enterprise ERP
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to your ExpoTrims House account
          </p>
        </div>

        <LoginForm />

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Lock className="h-3.5 w-3.5" />
          <span>Protected by HttpOnly rotating sessions &amp; RBAC</span>
        </div>
      </div>
    </div>
  );
}
