import Link from 'next/link';
import type { ProformaInvoiceRecord } from '@expotrims/shared-types';
import type { DataTableColumn } from '@/components/ui/data-table';
import { formatTrimMoney } from '@/lib/utils';

export const PI_TABLE_COLUMNS: readonly DataTableColumn<ProformaInvoiceRecord>[] = [
  {
    key: 'pi',
    header: 'PI #',
    render: (row) => (
      <div>
        <p className="font-mono text-xs font-semibold text-slate-900">
          {row.piNumber}
        </p>
        <p className="text-xs text-slate-500">
          {new Date(row.piDate).toLocaleDateString()}
        </p>
      </div>
    ),
  },
  {
    key: 'company',
    header: 'Buyer Company',
    render: (row) => (
      <div>
        <Link
          href={`/companies/${row.companyId}`}
          className="font-medium text-slate-900 hover:text-[var(--erp-accent)] hover:underline"
        >
          {row.companyName}
        </Link>
        <p className="text-xs text-slate-500">
          {row.orders.map((o) => o.orderNumber).join(', ')}
        </p>
      </div>
    ),
  },
  {
    key: 'value',
    header: 'PI Value (USD)',
    render: (row) => (
      <div>
        <p className="font-semibold text-slate-900">
          {formatTrimMoney(row.piValueUsd, 'USD', 2)}
        </p>
        <p className="text-xs text-slate-500">±{row.tolerancePercent}% tolerance</p>
      </div>
    ),
  },
  {
    key: 'bank',
    header: 'Beneficiary Bank',
    render: (row) => (
      <div>
        <p className="text-xs font-medium text-slate-800">{row.ourBankName}</p>
        <p className="text-xs text-slate-500">{row.paymentTerms}</p>
      </div>
    ),
  },
  {
    key: 'actions',
    header: 'Actions',
    render: (row) => (
      <Link
        href={`/print/pi/${row.id}`}
        className="text-xs font-medium text-[var(--erp-accent)] hover:underline"
      >
        Print PI
      </Link>
    ),
  },
];
