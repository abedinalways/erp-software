'use client';

import {
  TRIM_UOM_LABELS,
  type OrderSizeSplit,
  type SalesOrderItemRecord,
} from '@expotrims/shared-types';
import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { numberToUsdWords } from '@/lib/amount-words';
import { formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { useGetOrderByIdQuery } from '@/store/api/orders.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

function formatDateLabel(value?: string | null): string {
  if (!value) {
    return '—';
  }
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatItemSizes(sizes?: OrderSizeSplit[]): string {
  if (!sizes || sizes.length === 0) {
    return '';
  }
  return sizes.map((entry) => `${entry.size}: ${entry.qty.toLocaleString()}`).join(', ');
}

function formatRefBanner(
  po?: string | null,
  style?: string | null,
  job?: string | null,
): string {
  return [
    po ? `PO No: ${po}` : '',
    style ? `Style No: ${style}` : '',
    job ? `Job No: ${job}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

function formatItemRefs(item: SalesOrderItemRecord): string {
  return formatRefBanner(item.poNumber, item.styleNumber, item.jobNumber);
}

export function OrderPrintSheet({ orderId }: { orderId: string }) {
  const { data: order, isLoading } = useGetOrderByIdQuery(orderId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !order) {
    return <p className="p-8 text-sm text-slate-500">Loading print preview...</p>;
  }

  const headerRefs = formatRefBanner(
    order.poNumber,
    order.styleNumber,
    order.jobNumber,
  );
  const totalQty = order.items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const firstSummary = order.uomSummary.length === 1 ? order.uomSummary[0] : undefined;
  const singleUom = firstSummary
    ? TRIM_UOM_LABELS[firstSummary.uom]?.shortLabel ?? firstSummary.uom
    : '';

  return (
    <PrintSheetShell>
      <PrintLetterhead
        org={org}
        documentTitle="Order Sheet"
        documentNumber={order.orderNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'Order No', value: order.orderNumber },
          { label: 'Order Date', value: formatDateLabel(order.orderDate) },
          { label: 'PI No', value: order.linkedPiNumbers.join(', ') || '—' },
          { label: 'Season', value: order.season ?? '—' },
          { label: 'Delivery Date', value: formatDateLabel(order.deliveryDate) },
        ]}
        right={[
          { label: 'Customer', value: order.companyName },
          { label: 'Contact', value: order.contactName ?? '—' },
          { label: 'End Buyer', value: order.endBuyer ?? '—' },
          { label: 'Priority', value: order.priority },
          { label: 'Status', value: order.status },
        ]}
      />

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-10 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">ITEM NAME</th>
            <th className="border border-slate-900 px-2 py-1.5 text-center">COLOR</th>
            <th className="border border-slate-900 px-2 py-1.5 text-center">MEASUREMENT</th>
            <th className="w-20 border border-slate-900 px-2 py-1.5 text-right">QTY</th>
            <th className="w-14 border border-slate-900 px-2 py-1.5 text-center">UOM</th>
            <th className="w-24 border border-slate-900 px-2 py-1.5 text-right">UNIT PRICE $</th>
            <th className="w-28 border border-slate-900 px-2.5 py-1.5 text-right">AMOUNT IN USD</th>
          </tr>
        </thead>
        <tbody>
          {headerRefs && (
            <tr className="bg-slate-50/70">
              <td
                colSpan={8}
                className="border border-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-900"
              >
                {headerRefs}
              </td>
            </tr>
          )}
          {order.items.map((item, idx) => {
            const sizeText = formatItemSizes(item.sizeBreakdown);
            const itemRefs = formatItemRefs(item);
            return (
              <tr key={item.id}>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {idx + 1}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 align-top">
                  <p className="font-medium text-slate-900">{item.itemName}</p>
                  {itemRefs && (
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-600">
                      {itemRefs}
                    </p>
                  )}
                  {sizeText && (
                    <p className="mt-0.5 text-[10px] text-slate-600">
                      Sizes: {sizeText}
                    </p>
                  )}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {item.color ?? '—'}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {item.measurement ?? '—'}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-right align-top font-mono">
                  {Number(item.quantity).toLocaleString()}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {TRIM_UOM_LABELS[item.uom]?.shortLabel ?? item.uom}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-right align-top font-mono">
                  {formatTrimMoney(item.rateUsd, 'USD', 4)}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 text-right align-top font-mono">
                  {formatTrimMoney(item.lineTotalUsd, 'USD', 2)}
                </td>
              </tr>
            );
          })}
          <tr className="font-bold text-slate-900">
            <td colSpan={4} className="border border-slate-900 px-2.5 py-1.5 text-right">
              Total
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-right font-mono">
              {totalQty.toLocaleString()}
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-center">
              {singleUom || 'MIX'}
            </td>
            <td className="border border-slate-900 px-2 py-1.5" />
            <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
              {formatTrimMoney(order.totalAmountUsd, 'USD', 2)}
            </td>
          </tr>
        </tbody>
      </table>

      {!singleUom && order.uomSummary.length > 0 && (
        <p className="mt-1.5 text-[11px] text-slate-600">
          Qty Summary: {summarizeByUom(order.uomSummary)}
        </p>
      )}

      <p className="mt-3 text-xs font-bold text-slate-900">
        In USD: {numberToUsdWords(order.totalAmountUsd)}
      </p>

      {order.remarks && (
        <div className="mt-3 text-xs">
          <p className="font-bold text-slate-900">Remarks:</p>
          <p className="text-slate-800">{order.remarks}</p>
        </div>
      )}

      <footer className="mt-14 grid grid-cols-3 gap-8 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">Prepared By</div>
        <div className="border-t border-slate-500 pt-2">Approved By</div>
        <div className="border-t border-slate-500 pt-2">Customer&apos;s Acceptance</div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
