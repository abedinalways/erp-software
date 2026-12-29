'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatTrimMoney } from '@/lib/utils';
import {
  useGetCompanyByIdQuery,
  useRemoveCompanyContactMutation,
} from '@/store/api/companies.api';
import { AddContactModal } from './add-contact-modal';
import { CompanyFormModal } from './company-form-modal';

export function CompanyDetailView({ companyId }: { companyId: string }) {
  const { data: company, isLoading } = useGetCompanyByIdQuery(companyId);
  const [removeContact] = useRemoveCompanyContactMutation();
  const [editOpen, setEditOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading company profile...</p>;
  }

  if (!company) {
    return <p className="text-sm text-rose-600">Company not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/companies"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Companies
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {company.name}
            </h1>
            <StatusBadge
              label={company.status}
              tone={
                company.status === 'ACTIVE'
                  ? 'success'
                  : company.status === 'BLACKLISTED'
                    ? 'danger'
                    : 'warning'
              }
            />
          </div>
          <p className="text-sm text-slate-500">
            {company.country} · Credit Limit:{' '}
            {company.creditLimitUsd !== null
              ? formatTrimMoney(company.creditLimitUsd, 'USD')
              : 'Not set'}
          </p>
        </div>

        <Button type="button" variant="secondary" onClick={() => setEditOpen(true)}>
          Edit Company
        </Button>
      </div>

      <Card title="Company Details">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Address</dt>
            <dd className="mt-1 text-slate-800">{company.address ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Website</dt>
            <dd className="mt-1 text-slate-800">{company.website ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Marketing Officer</dt>
            <dd className="mt-1 text-slate-800">
              {company.marketingOfficerName ?? 'Unassigned'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Total Sample Requests</dt>
            <dd className="mt-1 text-slate-800">{company.samplesCount}</dd>
          </div>
        </dl>
      </Card>

      <Card
        title="Merchandiser Contacts"
        description="Key buyer contacts for sample approvals, orders, and commercial documents."
        action={
          <Button type="button" onClick={() => setContactOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Contact
          </Button>
        }
      >
        <ul className="divide-y divide-slate-200">
          {company.contacts.map((contact) => (
            <li
              key={contact.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {contact.name}
                  </p>
                  {contact.isPrimary && (
                    <StatusBadge label="Primary" tone="success" />
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {contact.designation ?? 'Contact'} · {contact.phone}
                  {contact.email ? ` · ${contact.email}` : ''}
                </p>
              </div>
              {company.contacts.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    void removeContact({
                      companyId: company.id,
                      contactId: contact.id,
                    })
                  }
                  className="text-xs text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <CompanyFormModal
        open={editOpen}
        editing={company}
        onClose={() => setEditOpen(false)}
      />
      <AddContactModal
        open={contactOpen}
        companyId={company.id}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
