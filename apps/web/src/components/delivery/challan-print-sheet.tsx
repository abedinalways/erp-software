'use client';

import { TRIM_UOM_LABELS } from '@expotrims/shared-types';
import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { useGetDeliveryChallanByIdQuery } from '@/store/api/delivery.api';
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

export function ChallanPrintSheet({ challanId }: { challanId: string }) {
  const { data: challan, isLoading } = useGetDeliveryChallanByIdQuery(challanId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !challan) {
    return <p className="p-8 text-sm text-slate-500">Loading Challan...</p>;
  }

  const totalQty = challan.items.reduce(
    (sum, item) => sum + Number(item.quantityDelivered),
    0,
  );
  const uniqueUoms = Array.from(new Set(challan.items.map((item) => item.uom)));
  const firstUom = uniqueUoms.length === 1 ? uniqueUoms[0] : undefined;
  const singleUom = firstUom
    ? TRIM_UOM_LABELS[firstUom]?.shortLabel ?? firstUom
    : '';
  const vehicleInfo = [
    challan.vehicleNumber,
    challan.driverName,
    challan.driverPhone,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <PrintSheetShell>
      <PrintLetterhead
        org={org}
        documentTitle="Delivery Challan"
        documentNumber={challan.challanNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'Challan No', value: challan.challanNumber },
          { label: 'Gate Pass No', value: challan.gatePassNumber },
          { label: 'Dispatched Date', value: formatDateLabel(challan.dispatchedAt) },
        ]}
        right={[
          { label: 'Deliver To', value: challan.companyName },
          { label: 'Address', value: challan.companyAddress ?? '—' },
          { label: 'Vehicle / Driver', value: vehicleInfo || '—' },
        ]}
      />

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-10 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="w-28 border border-slate-900 px-2 py-1.5 text-left">ORDER #</th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">ITEM NAME</th>
            <th className="border border-slate-900 px-2 py-1.5 text-center">COLOR</th>
            <th className="border border-slate-900 px-2 py-1.5 text-center">MEASUREMENT</th>
            <th className="w-28 border border-slate-900 px-2.5 py-1.5 text-right">DELIVERED QTY</th>
            <th className="w-16 border border-slate-900 px-2 py-1.5 text-center">UOM</th>
          </tr>
        </thead>
        <tbody>
          {challan.items.map((item, idx) => (
            <tr key={item.id}>
              <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                {idx + 1}
              </td>
              <td className="border border-slate-900 px-2 py-1.5 align-top font-mono text-[11px]">
                {item.orderNumber}
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 align-top font-medium text-slate-900">
                {item.itemName}
              </td>
              <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                {item.color ?? '—'}
              </td>
              <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                {item.measurement ?? '—'}
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 text-right align-top font-mono">
                {Number(item.quantityDelivered).toLocaleString()}
              </td>
              <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                {TRIM_UOM_LABELS[item.uom]?.shortLabel ?? item.uom}
              </td>
            </tr>
          ))}
          <tr className="font-bold text-slate-900">
            <td colSpan={5} className="border border-slate-900 px-2.5 py-1.5 text-right">
              Total
            </td>
            <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
              {totalQty.toLocaleString()}
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-center">
              {singleUom || 'MIX'}
            </td>
          </tr>
        </tbody>
      </table>

      <footer className="mt-16 grid grid-cols-3 gap-8 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">Storekeeper</div>
        <div className="border-t border-slate-500 pt-2">Security / Gate Pass</div>
        <div className="border-t border-slate-500 pt-2">Received By (Buyer)</div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
