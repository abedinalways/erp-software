'use client';

import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { useGetLcNegotiationPackQuery } from '@/store/api/commercial.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';

function formatUsd(value: number): string {
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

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
    <PrintSheetShell>
      <PrintLetterhead
        org={org}
        documentTitle="L/C Negotiation Pack"
        documentNumber={lc.lcNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'Applicant / Buyer', value: lc.companyName },
          { label: 'Address', value: pack.buyerAddress ?? 'Bangladesh' },
          { label: 'Issuing Bank', value: lc.issuingBank },
          { label: 'Tenor / Stage', value: `${lc.tenorDays} Days · ${lc.status}` },
        ]}
        right={[
          {
            label: 'Beneficiary Bank',
            value: beneficiaryBank?.bankName ?? beneficiaryBank?.name ?? '—',
          },
          { label: 'Branch', value: beneficiaryBank?.branchName ?? '—' },
          { label: 'Account No', value: beneficiaryBank?.accountNumber ?? '—' },
          {
            label: 'SWIFT / Routing',
            value: `${beneficiaryBank?.swiftCode ?? '—'} · ${beneficiaryBank?.routingNumber ?? '—'}`,
          },
        ]}
      />

      <div className="mb-3 text-xs">
        <span className="font-bold text-slate-900">Linked Proforma Invoices: </span>
        <span className="font-mono text-slate-800">
          {lc.linkedPis
            .map((pi) => `${pi.piNumber} (${formatUsd(pi.piValueUsd)})`)
            .join(', ') || '—'}
        </span>
      </div>

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-10 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="w-28 border border-slate-900 px-2 py-1.5 text-left">BILL #</th>
            <th className="w-28 border border-slate-900 px-2 py-1.5 text-center">BILL DATE</th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">
              DELIVERY CHALLANS / GATE PASSES
            </th>
            <th className="w-32 border border-slate-900 px-2.5 py-1.5 text-right">
              AMOUNT IN USD
            </th>
          </tr>
        </thead>
        <tbody>
          {bills.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="border border-slate-900 px-3 py-4 text-center text-slate-600"
              >
                No commercial bills linked yet. L/C Face Value shown below.
              </td>
            </tr>
          ) : (
            bills.map((bill, idx) => (
              <tr key={bill.id}>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {idx + 1}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 align-top font-mono font-semibold">
                  {bill.billNumber}
                </td>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {new Date(bill.billDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 align-top">
                  {bill.challans
                    .map((c) => `${c.challanNumber} (${c.gatePassNumber})`)
                    .join(', ')}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 text-right align-top font-mono">
                  {formatUsd(bill.totalAmount)}
                </td>
              </tr>
            ))
          )}
          <tr className="font-bold text-slate-900">
            <td colSpan={4} className="border border-slate-900 px-2.5 py-1.5 text-right">
              Total Negotiation Value (USD)
            </td>
            <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
              {formatUsd(pack.totalNegotiationUsd)}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="mt-3 text-xs font-bold text-slate-900">
        In USD: {pack.amountInWords}
      </p>

      <footer className="mt-16 grid grid-cols-3 gap-6 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">Prepared By (Commercial)</div>
        <div className="border-t border-slate-500 pt-2">Verified By (Accounts)</div>
        <div className="border-t border-slate-500 pt-2">Authorized Signatory</div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
