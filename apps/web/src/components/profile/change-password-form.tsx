'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { InputField } from '@/components/ui/input-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useChangePasswordMutation } from '@/store/api/auth.api';

export function ChangePasswordForm() {
  const router = useRouter();
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      router.replace('/login');
    } catch (error: unknown) {
      setErrorMessage(
        extractApiErrorMessage(error, 'Unable to change password.'),
      );
    }
  }

  return (
    <Card
      title="Change Password"
      description="Updating your password signs you out on all devices for security."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <InputField
            name="currentPassword"
            type="password"
            label="Current Password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
          <InputField
            name="newPassword"
            type="password"
            label="New Password"
            autoComplete="new-password"
            hint="Min 8 chars with uppercase, lowercase, and number."
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
          <InputField
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" isLoading={isLoading}>
            Update Password
          </Button>
        </div>
      </form>
    </Card>
  );
}
