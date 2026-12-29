'use client';

import { TRIM_UOM_LABELS } from '@expotrims/shared-types';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { numberToUsdWords } from '@/lib/amount-words';
import { formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { useGetOrderByIdQuery } from '@/store/api/orders.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

export function OrderPrintSheet({ orderId }: { orderId: string }) {
  const { data: order, isLoading } = useGetOrderByIdQuery(orderId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !order) {
    return <p className="p-8 text-sm text-slate-500">Loading print preview...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-4xl justify-end px-4 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Order Sheet
        </Button>
      </div>

      <article className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {org?.name ?? 'ExpoTrims House'}
          </h1>
          <p className="text-xs font-medium text-slate-600">
            {org?.tagline ?? 'A House of Quality Accessories Solution'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Head Office: {org?.headOfficeAddress ?? 'Uttara, Dhaka'}
          </p>
          <p className="text-[11px] text-slate-500">
            Factory: {org?.factoryAddress ?? 'Savar, Dhaka'} · {org?.phone ?? ''}
          </p>
          <p className="mt-3 inline-block rounded border border-slate-900 px-4 py-1 text-xs font-bold uppercase tracking-widest">
            Order Sheet
          </p>
        </header>

        <section className="my-5 grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <p><span className="font-semibold">Buyer:</span> {order.companyName}</p>
            <p><span className="font-semibold">End Buyer:</span> {order.endBuyer ?? '—'}</p>
            <p><span className="font-semibold">Style / Job:</span> {[order.styleNumber, order.jobNumber].filter(Boolean).join(' / ') || '—'}</p>
          </div>
          <div className="space-y-1 text-right">
            <p><span className="font-semibold">Order #:</span> {order.orderNumber}</p>
            <p><span className="font-semibold">Order Date:</span> {new Date(order.orderDate).toLocaleDateString()}</p>
            <p><span className="font-semibold">PO #:</span> {order.poNumber ?? '—'}</p>
          </div>
        </section>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-2 text-left">#</th>
              <th className="border border-slate-300 px-2 py-2 text-left">Item &amp; Spec</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Qty</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Unit Rate</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Total (USD)</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-slate-300 px-2 py-1.5">{idx + 1}</td>
                <td className="border border-slate-300 px-2 py-1.5">
                  <span className="font-semibold">{item.itemName}</span>
                  {item.color ? ` · ${item.color}` : ''}
                  {item.measurement ? ` · ${item.measurement}` : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right">
                  {item.quantity} {TRIM_UOM_LABELS[item.uom]?.shortLabel ?? item.uom}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                  {formatTrimMoney(item.rateUsd, 'USD', 4)}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-semibold">
                  {formatTrimMoney(item.lineTotalUsd, 'USD', 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p><span className="font-semibold">Total Qty:</span> {summarizeByUom(order.uomSummary)}</p>
          <p className="text-sm font-bold">Grand Total: {formatTrimMoney(order.totalAmountUsd, 'USD', 2)}</p>
        </div>
        <p className="mt-2 text-xs">
          <span className="font-semibold">In Words:</span> {numberToUsdWords(order.totalAmountUsd)}
        </p>

        <footer className="mt-16 grid grid-cols-3 gap-8 text-center text-xs">
          <div className="border-t border-slate-400 pt-2">Prepared By</div>
          <div className="border-t border-slate-400 pt-2">Approved By</div>
          <div className="border-t border-slate-400 pt-2">Customer&apos;s Acceptance</div>
        </footer>
      </article>
    </div>
  );
}
