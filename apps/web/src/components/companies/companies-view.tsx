'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CompanyRecord, CompanyStatus } from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import { formatTrimMoney } from '@/lib/utils';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { CompanyFormModal } from './company-form-modal';

type StatusFilter = 'ALL' | CompanyStatus;

const STATUS_TABS = [
  { value: 'ALL' as const, label: 'All' },
  { value: 'ACTIVE' as const, label: 'Active' },
  { value: 'INACTIVE' as const, label: 'Inactive' },
  { value: 'BLACKLISTED' as const, label: 'Blacklisted' },
];

function getStatusTone(status: CompanyStatus) {
  if (status === 'ACTIVE') return 'success' as const;
  if (status === 'BLACKLISTED') return 'danger' as const;
  return 'warning' as const;
}

export function CompaniesView() {
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CompanyRecord | null>(null);

  const { data, isLoading } = useGetCompaniesQuery({
    page,
    limit: 15,
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<CompanyRecord>[] = [
    {
      key: 'name',
      header: 'Buyer Company',
      render: (row) => (
        <div>
          <Link
            href={`/companies/${row.id}`}
            className="font-semibold text-slate-900 hover:text-[var(--erp-accent)] hover:underline"
          >
            {row.name}
          </Link>
          <p className="text-xs text-slate-500">{row.country}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Primary Contact',
      render: (row) => (
        <div>
          <p className="text-sm text-slate-800">{row.primaryContact?.name ?? '—'}</p>
          <p className="text-xs text-slate-500">{row.primaryContact?.phone ?? ''}</p>
        </div>
      ),
    },
    {
      key: 'credit',
      header: 'Credit Limit',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.creditLimitUsd !== null
            ? formatTrimMoney(row.creditLimitUsd, 'USD')
            : 'No limit set'}
        </span>
      ),
    },
    {
      key: 'samples',
      header: 'Samples',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.samplesCount}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge label={row.status} tone={getStatusTone(row.status)} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/companies/${row.id}`}
            className="text-xs font-medium text-[var(--erp-accent)] hover:underline"
          >
            View
          </Link>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setEditing(row);
              setModalOpen(true);
            }}
            className="px-2.5 py-1 text-xs"
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Buyer Companies
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Garment factory buyers, merchandiser contacts, and credit limit controls.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Company
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={STATUS_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search company or contact..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No buyer companies yet"
        emptyDescription="Add your first garment factory buyer to start tracking samples and orders."
      />

      <CompanyFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
