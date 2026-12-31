'use client';

import { TRIM_UOM_LABELS } from '@expotrims/shared-types';
import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { numberToUsdWords } from '@/lib/amount-words';
import { formatTrimMoney } from '@/lib/utils';
import { useGetOrganizationQuery } from '@/store/api/organization.api';
import { useGetProformaInvoiceByIdQuery } from '@/store/api/pi.api';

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

export function PiPrintSheet({ piId }: { piId: string }) {
  const { data: pi, isLoading } = useGetProformaInvoiceByIdQuery(piId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !pi) {
    return <p className="p-8 text-sm text-slate-500">Loading Proforma Invoice...</p>;
  }

  const totalQty = pi.items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const uniqueUoms = Array.from(new Set(pi.items.map((item) => item.uom)));
  const firstUom = uniqueUoms.length === 1 ? uniqueUoms[0] : undefined;
  const singleUom = firstUom
    ? TRIM_UOM_LABELS[firstUom]?.shortLabel ?? firstUom
    : '';

  return (
    <PrintSheetShell>
      <PrintLetterhead
        org={org}
        documentTitle="Proforma Invoice"
        documentNumber={pi.piNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'PI No', value: pi.piNumber },
          { label: 'PI Date', value: formatDateLabel(pi.piDate) },
          { label: 'HS Code', value: pi.hsCode ?? '—' },
          { label: 'Tolerance', value: `±${pi.tolerancePercent}%` },
        ]}
        right={[
          { label: 'Applicant / Buyer', value: pi.companyName },
          { label: 'Address', value: pi.companyAddress ?? '—' },
          { label: 'Payment Terms', value: pi.paymentTerms },
          { label: 'Validity', value: pi.offerValidity },
        ]}
      />

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-9 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="w-28 border border-slate-900 px-2 py-1.5 text-left">ORDER #</th>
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
          {pi.items.map((item, idx) => (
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
          ))}
          <tr className="font-bold text-slate-900">
            <td colSpan={5} className="border border-slate-900 px-2.5 py-1.5 text-right">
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
              {formatTrimMoney(pi.piValueUsd, 'USD', 2)}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="mt-3 text-xs font-bold text-slate-900">
        In USD: {numberToUsdWords(pi.piValueUsd)}
      </p>

      <section className="mt-4 grid grid-cols-1 gap-4 border border-slate-900 p-3 text-xs sm:grid-cols-2">
        <div className="space-y-1">
          <p><span className="font-bold">Beneficiary Bank:</span> {pi.ourBankName}</p>
          <p><span className="font-bold">SWIFT:</span> {pi.ourBankSwift ?? '—'} · <span className="font-bold">A/C:</span> {pi.ourBankAccountNo ?? '—'}</p>
          <p><span className="font-bold">Advising Bank:</span> {pi.advisingBank}</p>
        </div>
        <div className="space-y-1">
          <p><span className="font-bold">Shipment Terms:</span> {pi.shipmentTerms}</p>
          <p><span className="font-bold">Delivery Terms:</span> {pi.deliveryTerms}</p>
          <p><span className="font-bold">Packing:</span> {pi.packingTerms}</p>
        </div>
      </section>

      <footer className="mt-14 grid grid-cols-2 gap-12 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">Buyer&apos;s Acceptance</div>
        <div className="border-t border-slate-500 pt-2">
          For {org?.name ?? 'ExpoTrims Industries Ltd. | ExpoTrims House'}
        </div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
