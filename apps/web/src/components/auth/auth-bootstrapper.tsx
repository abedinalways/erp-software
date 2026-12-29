'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useRefreshSessionMutation } from '@/store/api/auth.api';
import { useAppSelector } from '@/store/hooks';

export function AuthBootstrapper({ children }: { children: ReactNode }) {
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const [refreshSession] = useRefreshSessionMutation();
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (!isInitialized && !attemptedRef.current) {
      attemptedRef.current = true;
      void refreshSession();
    }
  }, [isInitialized, refreshSession]);

  return <>{children}</>;
}
