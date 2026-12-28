'use client';

import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppHeader } from '@/components/layout/app-header';
import { ActiveSessionsList } from '@/components/profile/active-sessions-list';
import { ChangePasswordForm } from '@/components/profile/change-password-form';
import { ProfileDetailsForm } from '@/components/profile/profile-details-form';
import { useAppSelector } from '@/store/hooks';

function ProfileContent() {
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--erp-canvas)]">
      <AppHeader />
      <main className="mx-auto max-w-4xl space-y-6 px-6 py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Account &amp; Security
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Update your profile details, change your password, and manage active devices.
          </p>
        </div>

        <ProfileDetailsForm user={user} />
        <ChangePasswordForm />
        <ActiveSessionsList />
      </main>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
