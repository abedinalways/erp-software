'use client';

import { useRouter } from 'next/navigation';
import { Monitor, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  useGetSessionsQuery,
  useLogoutAllMutation,
  useRevokeSessionMutation,
} from '@/store/api/auth.api';

export function ActiveSessionsList() {
  const router = useRouter();
  const { data: sessions, isLoading } = useGetSessionsQuery();
  const [revokeSession, { isLoading: isRevoking }] = useRevokeSessionMutation();
  const [logoutAll, { isLoading: isSigningOutAll }] = useLogoutAllMutation();

  async function handleSignOutAll() {
    await logoutAll();
    router.replace('/login');
  }

  return (
    <Card
      title="Active Sessions"
      description="Devices currently signed into your ExpoTrims ERP account."
      action={
        <Button
          type="button"
          variant="danger"
          isLoading={isSigningOutAll}
          onClick={() => void handleSignOutAll()}
        >
          Sign Out All Devices
        </Button>
      }
    >
      {isLoading ? (
        <p className="text-sm text-slate-500">Loading active sessions...</p>
      ) : !sessions || sessions.length === 0 ? (
        <p className="text-sm text-slate-500">No active sessions found.</p>
      ) : (
        <ul className="divide-y divide-slate-200">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-600">
                  <Monitor className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">
                      {session.ipAddress ?? 'Unknown IP'}
                    </p>
                    {session.isCurrent && (
                      <StatusBadge label="Current Device" tone="success" />
                    )}
                  </div>
                  <p className="max-w-xl truncate text-xs text-slate-500">
                    {session.userAgent ?? 'Browser session'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Signed in {new Date(session.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {!session.isCurrent && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isRevoking}
                  onClick={() => void revokeSession(session.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Revoke
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
