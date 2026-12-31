'use client';

import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { useGetBuyerBillByIdQuery } from '@/store/api/commercial.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

function formatMoney(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function MushakPrint({ billId }: { billId: string }) {
  const { data: bill, isLoading } = useGetBuyerBillByIdQuery(billId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !bill) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Loading VAT Mushak-6.3 Tax Invoice...
      </div>
    );
  }

  const isDeemedExport = bill.billType === 'LC_COMMERCIAL';
  const vatRate = isDeemedExport ? 0 : 15;
  const vatAmount = Number(((bill.totalAmount * vatRate) / 100).toFixed(2));
  const grandTotal = Number((bill.totalAmount + vatAmount).toFixed(2));

  return (
    <PrintSheetShell>
      <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-slate-700">
        <span>Government of the People&apos;s Republic of Bangladesh · NBR</span>
        <span className="border border-slate-900 px-2.5 py-0.5 font-mono font-bold text-slate-900">
          MUSHAK-6.3
        </span>
      </div>

      <PrintLetterhead
        org={org}
        documentTitle="Tax Invoice (Mushak-6.3)"
        documentNumber={bill.billNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'Buyer / Recipient', value: bill.companyName },
          {
            label: 'Invoice Type',
            value: isDeemedExport
              ? 'Deemed Export (B2B L/C — 0% VAT)'
              : 'Local Supply (15% VAT)',
          },
          { label: 'L/C Ref', value: bill.lcNumber ?? '—' },
        ]}
        right={[
          {
            label: 'Date of Issue',
            value: new Date(bill.billDate).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
          },
          { label: 'Currency', value: bill.currency },
          {
            label: 'Supplier BIN',
            value: org?.binNumber ?? 'Configured in Settings',
          },
        ]}
      />

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-10 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">
              DELIVERY CHALLAN / GATE PASS
            </th>
            <th className="w-28 border border-slate-900 px-2 py-1.5 text-right">
              TAXABLE ({bill.currency})
            </th>
            <th className="w-20 border border-slate-900 px-2 py-1.5 text-center">
              VAT RATE
            </th>
            <th className="w-24 border border-slate-900 px-2 py-1.5 text-right">
              VAT AMOUNT
            </th>
            <th className="w-28 border border-slate-900 px-2.5 py-1.5 text-right">
              TOTAL INCL. VAT
            </th>
          </tr>
        </thead>
        <tbody>
          {bill.challans.map((chl, index) => {
            const lineVat = Number(((chl.amount * vatRate) / 100).toFixed(2));
            return (
              <tr key={chl.challanId}>
                <td className="border border-slate-900 px-2 py-1.5 text-center">
                  {index + 1}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 font-mono font-semibold">
                  {chl.challanNumber} ({chl.gatePassNumber})
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-right font-mono">
                  {formatMoney(chl.amount)}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-center font-mono">
                  {vatRate}%
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-right font-mono">
                  {formatMoney(lineVat)}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono font-semibold">
                  {formatMoney(chl.amount + lineVat)}
                </td>
              </tr>
            );
          })}
          <tr className="font-bold text-slate-900">
            <td colSpan={2} className="border border-slate-900 px-2.5 py-1.5 text-right">
              Total
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-right font-mono">
              {formatMoney(bill.totalAmount)}
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-center font-mono">
              {vatRate}%
            </td>
            <td className="border border-slate-900 px-2 py-1.5 text-right font-mono">
              {formatMoney(vatAmount)}
            </td>
            <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
              {bill.currency} {formatMoney(grandTotal)}
            </td>
          </tr>
        </tbody>
      </table>

      <footer className="mt-16 grid grid-cols-2 gap-8 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">
          Receiver&apos;s Signature &amp; Seal
        </div>
        <div className="border-t border-slate-500 pt-2">
          Authorized Officer (VAT &amp; Commercial)
        </div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
