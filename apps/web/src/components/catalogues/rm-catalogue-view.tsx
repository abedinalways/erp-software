'use client';

import { useState } from 'react';
import { TRIM_UOM_LABELS, type RmCatalogueRecord } from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  useDeleteRmCatalogueMutation,
  useGetRmCatalogueQuery,
} from '@/store/api/catalogues.api';
import { RmFormModal } from './rm-form-modal';

export function RmCatalogueView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RmCatalogueRecord | null>(null);

  const { data, isLoading } = useGetRmCatalogueQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });
  const [deleteRm] = useDeleteRmCatalogueMutation();

  const columns: readonly DataTableColumn<RmCatalogueRecord>[] = [
    {
      key: 'code',
      header: 'Code',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-900">
          {row.code}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Raw Material',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.countSpec ?? 'Standard spec'}</p>
        </div>
      ),
    },
    {
      key: 'uom',
      header: 'Unit / Reorder',
      render: (row) => (
        <span className="text-xs text-slate-700">
          {TRIM_UOM_LABELS[row.defaultUom]?.shortLabel ?? row.defaultUom} · Alert below{' '}
          {row.reorderLevel}
        </span>
      ),
    },
    {
      key: 'tracking',
      header: 'Shade & Lot Tracking',
      render: (row) => (
        <StatusBadge
          label={row.trackColorAndLot ? 'Color & Lot Tracked' : 'Pooled'}
          tone={row.trackColorAndLot ? 'success' : 'neutral'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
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
          <Button
            type="button"
            variant="ghost"
            onClick={() => void deleteRm(row.id)}
            className="px-2.5 py-1 text-xs text-rose-600 hover:text-rose-700"
          >
            Remove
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
            Raw Material Catalogue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Master yarn, rubber, paper, and chemical definitions with shade/lot tracking enabled.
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
          Add Material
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
          placeholder="Search material code, name, or count..."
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
        emptyTitle="No raw materials defined yet"
        emptyDescription="Add your first yarn, rubber, or packaging raw material."
      />

      <RmFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
