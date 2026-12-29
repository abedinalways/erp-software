'use client';

import { useState } from 'react';
import type { SupplierRecord } from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetSuppliersQuery } from '@/store/api/suppliers.api';
import { SupplierFormModal } from './supplier-form-modal';

export function SuppliersView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierRecord | null>(null);

  const { data, isLoading } = useGetSuppliersQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });

  const columns: readonly DataTableColumn<SupplierRecord>[] = [
    {
      key: 'name',
      header: 'Supplier',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.address ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row) => (
        <div>
          <p className="text-sm text-slate-800">{row.contactPerson ?? '—'}</p>
          <p className="text-xs text-slate-500">{row.phone ?? ''}</p>
        </div>
      ),
    },
    {
      key: 'meta',
      header: 'Lead Time / Rating',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.leadTimeDays !== null ? `${row.leadTimeDays}d` : '—'} ·{' '}
          {row.rating !== null ? `${row.rating}/5` : 'Unrated'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.status}
          tone={row.status === 'ACTIVE' ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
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
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Suppliers
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Raw material and trim vendors with lead times and ratings.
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
          Add Supplier
        </Button>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search supplier or contact..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
        />
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No suppliers yet"
        emptyDescription="Add your first yarn or accessories supplier."
      />

      <SupplierFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
