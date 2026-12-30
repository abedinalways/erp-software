'use client';

import { useState } from 'react';
import { Calculator, Plus, Trash2 } from 'lucide-react';
import type { BomRecipeRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { SelectField } from '@/components/ui/select-field';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetItemCatalogueQuery } from '@/store/api/catalogues.api';
import {
  useCalculateBomQuery,
  useDeleteBomRecipeMutation,
  useListBomRecipesQuery,
} from '@/store/api/manufacturing.api';
import { BomRecipeModal } from './bom-recipe-modal';

export function BomView() {
  const [modalOpen, setModalOpen] = useState(false);
  const [calcItemId, setCalcItemId] = useState('');
  const [calcQty, setCalcQty] = useState('10000');

  const { data: items } = useGetItemCatalogueQuery({ page: 1, limit: 100 });
  const { data: recipes = [], isLoading } = useListBomRecipesQuery(undefined);
  const [deleteRecipe] = useDeleteBomRecipeMutation();

  const numericQty = Number(calcQty);
  const { data: calcResult } = useCalculateBomQuery(
    { itemCatalogueId: calcItemId, orderQty: numericQty },
    { skip: !calcItemId || !Number.isFinite(numericQty) || numericQty <= 0 },
  );

  const columns: readonly DataTableColumn<BomRecipeRecord>[] = [
    {
      key: 'item',
      header: 'Finished Trim',
      render: (row) => (
        <span className="text-xs font-bold text-slate-900">
          {row.itemName} ({row.itemUom})
        </span>
      ),
    },
    {
      key: 'rm',
      header: 'Raw Material',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.rmName} ({row.rmUom})
        </span>
      ),
    },
    {
      key: 'qty',
      header: 'Per 1,000 Units',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-slate-900">
          {row.qtyPer1000Units} {row.rmUom}
        </span>
      ),
    },
    {
      key: 'wastage',
      header: 'Wastage %',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <span className="font-mono text-xs text-amber-700">
          +{row.wastagePercent}%
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'px-5 py-3.5 text-right',
      render: (row) => (
        <button
          type="button"
          onClick={() => void deleteRecipe(row.id)}
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label="Delete BOM recipe"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            BOM &amp; Consumption Calculator
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Map standard yarn &amp; tipping consumption per 1,000 trims units and instantly check live stock shortages.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Add BOM Recipe
        </Button>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Calculator className="h-4 w-4 text-[var(--erp-accent)]" />
          Live Order Raw Material Requirement Simulator
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField
            label="Select Trim Item"
            value={calcItemId}
            onChange={(e) => setCalcItemId(e.target.value)}
            options={[
              { value: '', label: 'Choose an item with BOM...' },
              ...(items?.items ?? []).map((i) => ({
                value: i.id,
                label: `${i.name} (${i.defaultUom})`,
              })),
            ]}
          />
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Order Quantity
            </span>
            <input
              type="number"
              min="1"
              value={calcQty}
              onChange={(e) => setCalcQty(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900"
            />
          </label>
        </div>

        {calcResult && (
          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {calcResult.requirements.length === 0 ? (
              <p className="text-xs text-slate-500">
                No BOM recipes linked to {calcResult.itemName} yet.
              </p>
            ) : (
              calcResult.requirements.map((req) => (
                <div
                  key={req.rmCatalogueId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{req.rmName}</p>
                    <p className="text-[11px] text-slate-500">
                      Net: {req.netRequiredQty} {req.rmUom} (+{req.wastagePercent}% wastage) → Gross:{' '}
                      <span className="font-mono font-bold text-slate-900">
                        {req.grossRequiredQty} {req.rmUom}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-600">
                      In Stock: {req.stockOnHand} {req.rmUom}
                    </span>
                    <StatusBadge
                      label={
                        req.shortageQty > 0
                          ? `Short: ${req.shortageQty} ${req.rmUom}`
                          : 'Stock OK'
                      }
                      tone={req.shortageQty > 0 ? 'danger' : 'success'}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={recipes}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyTitle="No BOM consumption recipes defined yet"
        emptyDescription="Click Add BOM Recipe to link finished trims with their raw material consumption."
      />

      <BomRecipeModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
