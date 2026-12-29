'use client';

import { TRIM_UOM_LABELS } from '@expotrims/shared-types';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { numberToUsdWords } from '@/lib/amount-words';
import { formatTrimMoney } from '@/lib/utils';
import { useGetOrganizationQuery } from '@/store/api/organization.api';
import { useGetProformaInvoiceByIdQuery } from '@/store/api/pi.api';

export function PiPrintSheet({ piId }: { piId: string }) {
  const { data: pi, isLoading } = useGetProformaInvoiceByIdQuery(piId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !pi) {
    return <p className="p-8 text-sm text-slate-500">Loading Proforma Invoice...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-4xl justify-end px-4 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Proforma Invoice
        </Button>
      </div>

      <article className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            {org?.name ?? 'ExpoTrims House'}
          </h1>
          <p className="text-xs text-slate-600">{org?.tagline ?? ''}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            {org?.headOfficeAddress ?? ''} · BIN: {org?.binNumber ?? '—'} · ERC: {org?.ercNumber ?? '—'}
          </p>
          <p className="mt-3 inline-block rounded border border-slate-900 px-4 py-1 text-xs font-bold uppercase tracking-widest">
            Proforma Invoice
          </p>
        </header>

        <section className="my-5 grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <p className="font-semibold">Applicant / Buyer:</p>
            <p className="font-bold text-slate-900">{pi.companyName}</p>
            <p className="text-slate-600">{pi.companyAddress ?? ''}</p>
          </div>
          <div className="space-y-1 text-right">
            <p><span className="font-semibold">PI No:</span> {pi.piNumber}</p>
            <p><span className="font-semibold">Date:</span> {new Date(pi.piDate).toLocaleDateString()}</p>
            <p><span className="font-semibold">HS Code:</span> {pi.hsCode ?? '—'} · Tolerance: ±{pi.tolerancePercent}%</p>
          </div>
        </section>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-2 text-left">Order #</th>
              <th className="border border-slate-300 px-2 py-2 text-left">Description</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Qty</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Unit Price</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Amount (USD)</th>
            </tr>
          </thead>
          <tbody>
            {pi.items.map((item) => (
              <tr key={item.id}>
                <td className="border border-slate-300 px-2 py-1.5 font-mono">{item.orderNumber}</td>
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

        <div className="mt-4 space-y-1 text-xs">
          <p className="text-right text-sm font-bold">
            Total PI Value: {formatTrimMoney(pi.piValueUsd, 'USD', 2)}
          </p>
          <p><span className="font-semibold">In Words:</span> {numberToUsdWords(pi.piValueUsd)}</p>
        </div>

        <section className="mt-5 grid grid-cols-2 gap-4 rounded border border-slate-200 p-3 text-xs">
          <div className="space-y-1">
            <p><span className="font-semibold">Beneficiary Bank:</span> {pi.ourBankName}</p>
            <p><span className="font-semibold">SWIFT:</span> {pi.ourBankSwift ?? '—'} · <span className="font-semibold">A/C:</span> {pi.ourBankAccountNo ?? '—'}</p>
            <p><span className="font-semibold">Advising Bank:</span> {pi.advisingBank}</p>
          </div>
          <div className="space-y-1">
            <p><span className="font-semibold">Payment:</span> {pi.paymentTerms}</p>
            <p><span className="font-semibold">Validity:</span> {pi.offerValidity}</p>
            <p><span className="font-semibold">Shipment:</span> {pi.shipmentTerms}</p>
          </div>
        </section>

        <footer className="mt-14 grid grid-cols-2 gap-12 text-center text-xs">
          <div className="border-t border-slate-400 pt-2">Buyer&apos;s Acceptance</div>
          <div className="border-t border-slate-400 pt-2">For {org?.name ?? 'ExpoTrims House'}</div>
        </footer>
      </article>
    </div>
  );
}
