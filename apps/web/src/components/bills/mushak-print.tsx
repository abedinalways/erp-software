'use client';

import { Printer } from 'lucide-react';
import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { Button } from '@/components/ui/button';
import { useGetBuyerBillByIdQuery } from '@/store/api/commercial.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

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
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto max-w-4xl space-y-5 rounded-2xl bg-white p-10 shadow-sm print:max-w-none print:rounded-none print:p-6 print:shadow-none">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
          <span>Government of the People&apos;s Republic of Bangladesh · NBR</span>
          <span className="rounded border border-slate-900 px-2 py-0.5 font-mono font-bold text-slate-900">
            MUSHAK-6.3
          </span>
        </div>

        <PrintLetterhead
          org={org}
          documentTitle="Tax Invoice (Mushak-6.3)"
          documentNumber={bill.billNumber}
          action={
            <Button onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Mushak-6.3
            </Button>
          }
        />

        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-slate-900">Buyer / Recipient</p>
            <p className="mt-1 font-semibold text-slate-800">{bill.companyName}</p>
            <p className="text-slate-600">
              Invoice Type: {isDeemedExport ? 'Deemed Export (B2B L/C — 0% VAT)' : 'Local Supply (15% VAT)'}
            </p>
            {bill.lcNumber && (
              <p className="font-mono text-slate-600">L/C Ref: {bill.lcNumber}</p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-slate-900">Invoice &amp; Issue Details</p>
            <p className="mt-1 text-slate-600">
              Date of Issue: {new Date(bill.billDate).toLocaleDateString()}
            </p>
            <p className="text-slate-600">Currency: {bill.currency}</p>
            <p className="text-slate-600">
              Supplier BIN: {org?.binNumber ?? 'Configured in Settings'}
            </p>
          </div>
        </div>

        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-50 text-left text-slate-700">
              <th className="px-3 py-2">SL</th>
              <th className="px-3 py-2">Delivery Challan / Gate Pass</th>
              <th className="px-3 py-2 text-right">Taxable Value ({bill.currency})</th>
              <th className="px-3 py-2 text-right">VAT Rate</th>
              <th className="px-3 py-2 text-right">VAT Amount</th>
              <th className="px-3 py-2 text-right">Total incl. VAT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bill.challans.map((chl, index) => {
              const lineVat = Number(((chl.amount * vatRate) / 100).toFixed(2));
              return (
                <tr key={chl.challanId}>
                  <td className="px-3 py-2">{index + 1}</td>
                  <td className="px-3 py-2 font-mono font-semibold">
                    {chl.challanNumber} ({chl.gatePassNumber})
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {chl.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2 text-right font-mono">{vatRate}%</td>
                  <td className="px-3 py-2 text-right font-mono">
                    {lineVat.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold">
                    {(chl.amount + lineVat).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900">
              <td colSpan={2} className="px-3 py-2.5">Total</td>
              <td className="px-3 py-2.5 text-right font-mono">
                {bill.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="px-3 py-2.5 text-right font-mono">{vatRate}%</td>
              <td className="px-3 py-2.5 text-right font-mono">
                {vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
              <td className="px-3 py-2.5 text-right font-mono">
                {bill.currency} {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="grid grid-cols-2 gap-8 pt-12 text-center text-xs text-slate-600">
          <div className="border-t border-slate-300 pt-2">
            Receiver&apos;s Signature &amp; Seal
          </div>
          <div className="border-t border-slate-300 pt-2">
            Authorized Officer (VAT &amp; Commercial)
          </div>
        </div>

        <PrintComplianceFooter />
      </div>
    </div>
  );
}
