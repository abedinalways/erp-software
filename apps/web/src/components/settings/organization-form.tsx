'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { Currency } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { InputField } from '@/components/ui/input-field';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useGetOrganizationQuery,
  useUpdateOrganizationMutation,
} from '@/store/api/organization.api';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($) — Export / Deemed Export' },
  { value: 'BDT', label: 'BDT (৳) — Local Currency' },
] as const;

export function OrganizationForm() {
  const { data: org, isLoading } = useGetOrganizationQuery();
  const [updateOrg, { isLoading: isSaving }] = useUpdateOrganizationMutation();
  const [form, setForm] = useState({
    name: '',
    tagline: '',
    headOfficeAddress: '',
    factoryAddress: '',
    phone: '',
    email: '',
    website: '',
    binNumber: '',
    ercNumber: '',
    orderPrefix: 'ORD',
    piPrefix: 'PI',
    billPrefix: 'EXP',
    defaultCurrency: 'USD' as Currency,
  });
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!org) return;
    setForm({
      name: org.name,
      tagline: org.tagline ?? '',
      headOfficeAddress: org.headOfficeAddress ?? '',
      factoryAddress: org.factoryAddress ?? '',
      phone: org.phone ?? '',
      email: org.email ?? '',
      website: org.website ?? '',
      binNumber: org.binNumber ?? '',
      ercNumber: org.ercNumber ?? '',
      orderPrefix: org.orderPrefix,
      piPrefix: org.piPrefix,
      billPrefix: org.billPrefix,
      defaultCurrency: org.defaultCurrency,
    });
  }, [org]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    try {
      await updateOrg({
        ...form,
        tagline: form.tagline.trim() || null,
        headOfficeAddress: form.headOfficeAddress.trim() || null,
        factoryAddress: form.factoryAddress.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        website: form.website.trim() || null,
        binNumber: form.binNumber.trim() || null,
        ercNumber: form.ercNumber.trim() || null,
      }).unwrap();
      setFeedback({ tone: 'success', text: 'Organization settings saved.' });
    } catch (error: unknown) {
      setFeedback({
        tone: 'error',
        text: extractApiErrorMessage(error, 'Failed to save organization settings.'),
      });
    }
  }

  return (
    <Card
      title="Company Letterhead & Document Prefixes"
      description="Used across printable Order Sheets, Proforma Invoices, Delivery Challans, and Bills."
    >
      {isLoading ? (
        <p className="text-sm text-slate-500">Loading organization profile...</p>
      ) : (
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
              label="Company Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <InputField
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
            <InputField
              label="Head Office Address"
              value={form.headOfficeAddress}
              onChange={(e) => setForm({ ...form, headOfficeAddress: e.target.value })}
            />
            <InputField
              label="Factory Address"
              value={form.factoryAddress}
              onChange={(e) => setForm({ ...form, factoryAddress: e.target.value })}
            />
            <InputField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <InputField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <InputField
              label="Website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
            <SelectField
              label="Default Currency"
              options={CURRENCY_OPTIONS}
              value={form.defaultCurrency}
              onChange={(e) =>
                setForm({ ...form, defaultCurrency: e.target.value as Currency })
              }
            />
            <InputField
              label="BIN Number"
              value={form.binNumber}
              onChange={(e) => setForm({ ...form, binNumber: e.target.value })}
            />
            <InputField
              label="ERC / Bond Number"
              value={form.ercNumber}
              onChange={(e) => setForm({ ...form, ercNumber: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <InputField
              label="Order Prefix"
              value={form.orderPrefix}
              onChange={(e) => setForm({ ...form, orderPrefix: e.target.value })}
              required
            />
            <InputField
              label="PI Prefix"
              value={form.piPrefix}
              onChange={(e) => setForm({ ...form, piPrefix: e.target.value })}
              required
            />
            <InputField
              label="Bill Prefix"
              value={form.billPrefix}
              onChange={(e) => setForm({ ...form, billPrefix: e.target.value })}
              required
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" isLoading={isSaving}>
              Save Organization Settings
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
