'use client';

import { useState, type FormEvent } from 'react';
import type { AuthUser } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { InputField } from '@/components/ui/input-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useUpdateProfileMutation } from '@/store/api/auth.api';

interface ProfileDetailsFormProps {
  user: AuthUser;
}

export function ProfileDetailsForm({ user }: ProfileDetailsFormProps) {
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [department, setDepartment] = useState(user.department ?? '');
  const [designation, setDesignation] = useState(user.designation ?? '');
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    try {
      await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        department: department.trim() || null,
        designation: designation.trim() || null,
      }).unwrap();
      setFeedback({ tone: 'success', text: 'Profile updated successfully.' });
    } catch (error: unknown) {
      setFeedback({
        tone: 'error',
        text: extractApiErrorMessage(error, 'Could not update profile.'),
      });
    }
  }

  return (
    <Card
      title="Personal Information"
      description="Keep your contact details and job title up to date."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {feedback && (
          <div
            className={
              feedback.tone === 'success'
                ? 'rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700'
                : 'rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700'
            }
          >
            {feedback.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            name="fullName"
            label="Full Name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
          <InputField
            name="email"
            label="Email Address"
            value={user.email}
            disabled
            hint="Contact an administrator to change your login email."
          />
          <InputField
            name="phone"
            label="Phone Number"
            placeholder="+880 1XXX-XXXXXX"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <InputField
            name="department"
            label="Department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          />
          <InputField
            name="designation"
            label="Designation"
            value={designation}
            onChange={(event) => setDesignation(event.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" isLoading={isLoading}>
            Save Changes
          </Button>
        </div>
      </form>
    </Card>
  );
}
