import Link from 'next/link';
import type { SalesOrderRecord } from '@expotrims/shared-types';
import type { DataTableColumn } from '@/components/ui/data-table';
import { formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { OrderStatusBadge } from './order-status-badge';

export const ORDER_TABLE_COLUMNS: readonly DataTableColumn<SalesOrderRecord>[] = [
  {
    key: 'order',
    header: 'Order #',
    render: (row) => (
      <div>
        <Link
          href={`/orders/${row.id}`}
          className="font-mono text-xs font-semibold text-slate-900 hover:text-[var(--erp-accent)] hover:underline"
        >
          {row.orderNumber}
        </Link>
        <p className="text-xs text-slate-500">
          {row.linkedPiNumbers.length > 0
            ? `PI: ${row.linkedPiNumbers.join(', ')}`
            : row.poNumber
              ? `PO: ${row.poNumber}`
              : 'No PI linked yet'}
        </p>
      </div>
    ),
  },
  {
    key: 'company',
    header: 'Buyer / Brand',
    render: (row) => (
      <div>
        <Link
          href={`/companies/${row.companyId}`}
          className="font-medium text-slate-900 hover:text-[var(--erp-accent)] hover:underline"
        >
          {row.companyName}
        </Link>
        <p className="text-xs text-slate-500">{row.endBuyer ?? '—'}</p>
      </div>
    ),
  },
  {
    key: 'style',
    header: 'Style / Qty',
    render: (row) => (
      <div>
        <p className="text-sm text-slate-800">{row.styleNumber ?? '—'}</p>
        <p className="text-xs text-slate-500">{summarizeByUom(row.uomSummary)}</p>
      </div>
    ),
  },
  {
    key: 'amount',
    header: 'Total (USD)',
    render: (row) => (
      <span className="font-semibold text-slate-900">
        {formatTrimMoney(row.totalAmountUsd, 'USD', 2)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status / TNA',
    render: (row) => {
      const isOpen =
        row.status !== 'COMPLETED' &&
        row.status !== 'CANCELLED' &&
        row.status !== 'REJECTED';
      const daysLeft = row.deliveryDate
        ? Math.ceil(
            (new Date(row.deliveryDate).getTime() - Date.now()) /
              (1000 * 60 * 60 * 24),
          )
        : null;
      const atRisk = isOpen && daysLeft !== null && daysLeft <= 7;

      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={row.status} />
          {atRisk && (
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
              {daysLeft < 0 ? 'Overdue' : `${daysLeft}d left`}
            </span>
          )}
        </div>
      );
    },
  },
  {
    key: 'actions',
    header: 'Actions',
    render: (row) => (
      <div className="flex items-center gap-3 text-xs font-medium">
        <Link
          href={`/orders/${row.id}`}
          className="text-[var(--erp-accent)] hover:underline"
        >
          Open
        </Link>
        <Link
          href={`/print/order/${row.id}`}
          className="text-slate-600 hover:text-slate-900 hover:underline"
        >
          Print
        </Link>
      </div>
    ),
  },
];
