'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  OrderPriority,
  OrderSizeSplit,
  TrimUom,
} from '@expotrims/shared-types';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetItemCatalogueQuery } from '@/store/api/catalogues.api';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { useCreateOrderMutation } from '@/store/api/orders.api';

export interface OrderDraftRow {
  key: string;
  itemCatalogueId: string;
  itemName: string;
  color: string;
  measurement: string;
  uom: TrimUom;
  quantity: string;
  rateUsd: string;
  splitBySize: boolean;
  sizeBreakdown: OrderSizeSplit[];
}

export interface OrderHeaderState {
  companyId: string;
  poNumber: string;
  endBuyer: string;
  styleNumber: string;
  season: string;
  jobNumber: string;
  deliveryDate: string;
  priority: OrderPriority;
  remarks: string;
}

function createEmptyRow(): OrderDraftRow {
  return {
    key: crypto.randomUUID(),
    itemCatalogueId: '',
    itemName: '',
    color: '',
    measurement: '',
    uom: 'yard',
    quantity: '',
    rateUsd: '',
    splitBySize: false,
    sizeBreakdown: [],
  };
}

export function useOrderForm() {
  const router = useRouter();
  const { data: companies } = useGetCompaniesQuery({
    page: 1,
    limit: 100,
    status: 'ACTIVE',
  });
  const { data: catalogue } = useGetItemCatalogueQuery({ page: 1, limit: 100 });
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const [header, setHeader] = useState<OrderHeaderState>({
    companyId: '',
    poNumber: '',
    endBuyer: '',
    styleNumber: '',
    season: '',
    jobNumber: '',
    deliveryDate: '',
    priority: 'MEDIUM',
    remarks: '',
  });
  const [rows, setRows] = useState<OrderDraftRow[]>([createEmptyRow()]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!header.companyId && companies?.items[0]?.id) {
      setHeader((prev) => ({ ...prev, companyId: companies.items[0]?.id ?? '' }));
    }
  }, [companies, header.companyId]);

  function updateRow(key: string, patch: Partial<OrderDraftRow>) {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }

  function pickCatalogueItem(key: string, catalogueId: string) {
    const match = catalogue?.items.find((item) => item.id === catalogueId);
    updateRow(key, {
      itemCatalogueId: catalogueId,
      ...(match ? { itemName: match.name, uom: match.defaultUom } : {}),
    });
  }

  function addRow() {
    setRows((prev) => [...prev, createEmptyRow()]);
  }

  function removeRow(key: string) {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev));
  }

  const grandTotalUsd = rows.reduce((sum, row) => {
    const qty = Number(row.quantity) || 0;
    const rate = Number(row.rateUsd) || 0;
    return sum + qty * rate;
  }, 0);

  async function submitOrder(submitForApproval: boolean) {
    setErrorMessage(null);
    if (!header.companyId) {
      setErrorMessage('Please select an active buyer company.');
      return;
    }

    const validItems = rows.map((row) => ({
      itemCatalogueId: row.itemCatalogueId || null,
      itemName: row.itemName.trim(),
      color: row.color.trim() || null,
      measurement: row.measurement.trim() || null,
      uom: row.uom,
      quantity: Number(row.quantity) || 0,
      rateUsd: Number(row.rateUsd) || 0,
      sizeBreakdown: row.splitBySize
        ? row.sizeBreakdown.filter((s) => s.size.trim() && s.qty > 0)
        : [],
    }));

    if (validItems.some((item) => !item.itemName || item.quantity <= 0)) {
      setErrorMessage('Every order row must have an item name and quantity > 0.');
      return;
    }

    try {
      const created = await createOrder({
        companyId: header.companyId,
        poNumber: header.poNumber.trim() || null,
        endBuyer: header.endBuyer.trim() || null,
        styleNumber: header.styleNumber.trim() || null,
        season: header.season.trim() || null,
        jobNumber: header.jobNumber.trim() || null,
        deliveryDate: header.deliveryDate
          ? new Date(header.deliveryDate).toISOString()
          : null,
        priority: header.priority,
        remarks: header.remarks.trim() || null,
        submitForApproval,
        items: validItems,
      }).unwrap();
      router.push(`/orders/${created.id}`);
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not create order.'));
    }
  }

  return {
    companies: companies?.items ?? [],
    catalogue: catalogue?.items ?? [],
    header,
    setHeader,
    rows,
    updateRow,
    pickCatalogueItem,
    addRow,
    removeRow,
    grandTotalUsd,
    submitOrder,
    isLoading,
    errorMessage,
  };
}
