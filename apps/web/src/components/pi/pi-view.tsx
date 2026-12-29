'use client';

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useGetProformaInvoicesQuery } from '@/store/api/pi.api';
import { PI_TABLE_COLUMNS } from './pi-columns';
import { PiFormModal } from './pi-form-modal';

export function PiView() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useGetProformaInvoicesQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Proforma Invoices (PI)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Issue single or multi-order consolidated PIs with HS codes, SWIFT details, and L/C terms.
          </p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New PI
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
          placeholder="Search PI #, HS code, or buyer..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
        />
      </div>

      <DataTable
        columns={PI_TABLE_COLUMNS}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No Proforma Invoices yet"
        emptyDescription="Consolidate approved buyer orders into a formal Proforma Invoice."
      />

      <PiFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
