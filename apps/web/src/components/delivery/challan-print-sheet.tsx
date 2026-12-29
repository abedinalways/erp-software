'use client';

import { TRIM_UOM_LABELS } from '@expotrims/shared-types';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetDeliveryChallanByIdQuery } from '@/store/api/delivery.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

export function ChallanPrintSheet({ challanId }: { challanId: string }) {
  const { data: challan, isLoading } = useGetDeliveryChallanByIdQuery(challanId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !challan) {
    return <p className="p-8 text-sm text-slate-500">Loading Challan...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-4xl justify-end px-4 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Delivery Challan
        </Button>
      </div>

      <article className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            {org?.name ?? 'ExpoTrims House'}
          </h1>
          <p className="text-xs text-slate-600">{org?.factoryAddress ?? ''}</p>
          <p className="mt-3 inline-block rounded border border-slate-900 px-4 py-1 text-xs font-bold uppercase tracking-widest">
            Delivery Challan &amp; Gate Pass
          </p>
        </header>

        <section className="my-5 grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <p><span className="font-semibold">Deliver To:</span> {challan.companyName}</p>
            <p className="text-slate-600">{challan.companyAddress ?? ''}</p>
            <p><span className="font-semibold">Vehicle / Driver:</span> {[challan.vehicleNumber, challan.driverName, challan.driverPhone].filter(Boolean).join(' · ') || '—'}</p>
          </div>
          <div className="space-y-1 text-right">
            <p><span className="font-semibold">Challan #:</span> {challan.challanNumber}</p>
            <p><span className="font-semibold">Gate Pass #:</span> {challan.gatePassNumber}</p>
            <p><span className="font-semibold">Dispatched:</span> {new Date(challan.dispatchedAt).toLocaleDateString()}</p>
          </div>
        </section>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-2 text-left">Order #</th>
              <th className="border border-slate-300 px-2 py-2 text-left">Item &amp; Spec</th>
              <th className="border border-slate-300 px-2 py-2 text-right">Delivered Qty</th>
            </tr>
          </thead>
          <tbody>
            {challan.items.map((item) => (
              <tr key={item.id}>
                <td className="border border-slate-300 px-2 py-1.5 font-mono">{item.orderNumber}</td>
                <td className="border border-slate-300 px-2 py-1.5">
                  <span className="font-semibold">{item.itemName}</span>
                  {item.color ? ` · ${item.color}` : ''}
                  {item.measurement ? ` · ${item.measurement}` : ''}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-right font-semibold">
                  {item.quantityDelivered} {TRIM_UOM_LABELS[item.uom]?.shortLabel ?? item.uom}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <footer className="mt-16 grid grid-cols-3 gap-8 text-center text-xs">
          <div className="border-t border-slate-400 pt-2">Storekeeper</div>
          <div className="border-t border-slate-400 pt-2">Security / Gate Pass</div>
          <div className="border-t border-slate-400 pt-2">Received By (Buyer)</div>
        </footer>
      </article>
    </div>
  );
}
