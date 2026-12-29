'use client';

import { useState } from 'react';
import { TRIM_UOM_LABELS, type ItemCatalogueRecord } from '@expotrims/shared-types';
import { Plus, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  useDeleteItemCatalogueMutation,
  useGetItemCatalogueQuery,
  useLoadStandardTrimsMutation,
} from '@/store/api/catalogues.api';
import { ItemFormModal } from './item-form-modal';

export function ItemCatalogueView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ItemCatalogueRecord | null>(null);

  const { data, isLoading } = useGetItemCatalogueQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });
  const [loadStandard, { isLoading: isLoadingStd }] =
    useLoadStandardTrimsMutation();
  const [deleteItem] = useDeleteItemCatalogueMutation();

  const columns: readonly DataTableColumn<ItemCatalogueRecord>[] = [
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
      header: 'Trim Item',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          {row.description && (
            <p className="text-xs text-slate-500">{row.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <StatusBadge label={row.category} tone="neutral" />,
    },
    {
      key: 'uom',
      header: 'Default UOM',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {TRIM_UOM_LABELS[row.defaultUom]?.label ?? row.defaultUom}
        </span>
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
            onClick={() => void deleteItem(row.id)}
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
            Item Catalogue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Standardized garment trim products linked directly to sales orders and production.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            isLoading={isLoadingStd}
            onClick={() => void loadStandard()}
          >
            <Sparkles className="h-4 w-4" />
            Load Standard Trims
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>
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
          placeholder="Search code, name, or category..."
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
        emptyTitle="No trim items yet"
        emptyDescription="Click Load Standard Trims to populate common ExpoTrims products or add your own."
      />

      <ItemFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
