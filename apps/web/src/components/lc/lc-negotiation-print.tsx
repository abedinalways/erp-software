'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetOrganizationQuery } from '@/store/api/organization.api';
import { useGetLcNegotiationPackQuery } from '@/store/api/commercial.api';

export function LcNegotiationPrint({ lcId }: { lcId: string }) {
  const { data: pack, isLoading } = useGetLcNegotiationPackQuery(lcId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !pack) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Loading L/C Negotiation Document Pack...
      </div>
    );
  }

  const { lc, beneficiaryBank, bills } = pack;

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto max-w-4xl space-y-6 rounded-2xl bg-white p-10 shadow-sm print:max-w-none print:rounded-none print:p-6 print:shadow-none">
        <div className="flex items-start justify-between border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              {org?.name ?? 'ExpoTrims House'}
            </h1>
            <p className="text-xs text-slate-500">
              {org?.headOfficeAddress ?? 'Dhaka, Bangladesh'}
            </p>
            <p className="text-xs text-slate-500">
              BIN: {org?.binNumber ?? '—'} · ERC: {org?.ercNumber ?? '—'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              L/C Bank Negotiation Pack
            </p>
            <p className="font-mono text-base font-bold text-slate-900">
              {lc.lcNumber}
            </p>
            <div className="mt-2 print:hidden">
              <Button onClick={() => window.print()}>
                <Printer className="mr-1.5 h-4 w-4" />
                Print Document Pack
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="font-bold text-slate-900">Applicant / Buyer</p>
            <p className="mt-1 font-semibold text-slate-800">{lc.companyName}</p>
            <p className="text-slate-500">{pack.buyerAddress ?? 'Bangladesh'}</p>
            <p className="mt-2 text-slate-600">Issuing Bank: {lc.issuingBank}</p>
            <p className="text-slate-600">
              Tenor: {lc.tenorDays} Days · Stage: {lc.status}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="font-bold text-slate-900">Beneficiary Negotiating Bank</p>
            <p className="mt-1 font-semibold text-slate-800">
              {beneficiaryBank?.bankName ?? beneficiaryBank?.name ?? '—'}
            </p>
            <p className="text-slate-500">
              Branch: {beneficiaryBank?.branchName ?? '—'}
            </p>
            <p className="text-slate-600">
              A/C: {beneficiaryBank?.accountNumber ?? '—'}
            </p>
            <p className="text-slate-600">
              SWIFT: {beneficiaryBank?.swiftCode ?? '—'} · Routing:{' '}
              {beneficiaryBank?.routingNumber ?? '—'}
            </p>
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            Linked Proforma Invoices
          </h2>
          <div className="flex flex-wrap gap-2">
            {lc.linkedPis.map((pi) => (
              <span
                key={pi.piId}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs text-slate-800"
              >
                {pi.piNumber} (${pi.piValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })})
              </span>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
            Commercial Bills & Delivery Challan Schedule
          </h2>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-left text-slate-600">
                <th className="px-3 py-2">Bill #</th>
                <th className="px-3 py-2">Bill Date</th>
                <th className="px-3 py-2">Delivery Challans / Gate Passes</th>
                <th className="px-3 py-2 text-right">Amount (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bills.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    No commercial bills linked yet. L/C Face Value shown below.
                  </td>
                </tr>
              ) : (
                bills.map((bill) => (
                  <tr key={bill.id}>
                    <td className="px-3 py-2 font-mono font-semibold">
                      {bill.billNumber}
                    </td>
                    <td className="px-3 py-2">
                      {new Date(bill.billDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2">
                      {bill.challans
                        .map((c) => `${c.challanNumber} (${c.gatePassNumber})`)
                        .join(', ')}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold">
                      ${bill.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex items-center justify-between font-bold text-slate-900">
            <span>Total Negotiation Value (USD)</span>
            <span className="font-mono text-base">
              ${pack.totalNegotiationUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <p className="mt-1.5 font-medium text-slate-700">
            In Words: {pack.amountInWords}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-12 text-center text-xs text-slate-600">
          <div className="border-t border-slate-300 pt-2">Prepared By (Commercial)</div>
          <div className="border-t border-slate-300 pt-2">Verified By (Accounts)</div>
          <div className="border-t border-slate-300 pt-2">Authorized Signatory</div>
        </div>
      </div>
    </div>
  );
}
