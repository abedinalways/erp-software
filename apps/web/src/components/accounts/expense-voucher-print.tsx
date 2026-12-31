'use client';

import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { PrintMetaGrid } from '@/components/print/print-meta-grid';
import { PrintSheetShell } from '@/components/print/print-sheet-shell';
import { bdtAmountToWords } from '@/lib/bdt-words';
import { useGetExpenseByIdQuery } from '@/store/api/accounts.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';
import { EXPENSE_CATEGORY_LABEL } from './expense-categories';

function formatMoney(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function ExpenseVoucherPrint({ expenseId }: { expenseId: string }) {
  const { data: expense, isLoading } = useGetExpenseByIdQuery(expenseId);
  const { data: org } = useGetOrganizationQuery();

  if (isLoading || !expense) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Loading Expense Voucher...
      </div>
    );
  }

  const isConveyance =
    expense.category === 'CONVEYANCE' || expense.lineItems.length > 0;
  const netPayable = Number((expense.amount - expense.advanceAmount).toFixed(2));
  const voucherDate = new Date(expense.expenseDate).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const submitter = [
    expense.submittedBy ?? 'Accounts / Staff',
    expense.designation ? `(${expense.designation})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <PrintSheetShell>
      <PrintLetterhead
        org={org}
        documentTitle={isConveyance ? 'Conveyance Voucher' : 'Expense Voucher'}
        documentNumber={expense.expenseNumber}
      />

      <PrintMetaGrid
        left={[
          { label: 'Voucher No', value: expense.expenseNumber },
          { label: 'Voucher Date', value: voucherDate },
          {
            label: 'Category',
            value: EXPENSE_CATEGORY_LABEL[expense.category] ?? expense.category,
          },
          { label: 'Advance From', value: expense.advanceFrom ?? '—' },
        ]}
        right={[
          { label: 'Submitted By', value: submitter },
          {
            label: 'Advance Taken',
            value:
              expense.advanceAmount > 0
                ? `${expense.currency} ${formatMoney(expense.advanceAmount)}`
                : '—',
          },
          { label: 'Bought From', value: expense.boughtFrom ?? '—' },
          { label: 'Currency', value: expense.currency },
        ]}
      />

      <table className="w-full border-collapse border border-slate-900 text-xs">
        <thead>
          <tr className="bg-slate-100 text-[11px] font-bold uppercase text-slate-900">
            <th className="w-10 border border-slate-900 px-2 py-1.5 text-center">SL</th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">
              DESCRIPTION OF EXPENDITURE
            </th>
            <th className="border border-slate-900 px-2.5 py-1.5 text-left">REMARKS</th>
            <th className="w-32 border border-slate-900 px-2.5 py-1.5 text-right">
              AMOUNT ({expense.currency})
            </th>
          </tr>
        </thead>
        <tbody>
          {expense.lineItems.length > 0 ? (
            expense.lineItems.map((line, index) => (
              <tr key={index}>
                <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                  {index + 1}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 align-top font-medium text-slate-900">
                  {line.description}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 align-top text-slate-700">
                  {line.remarks ?? '—'}
                </td>
                <td className="border border-slate-900 px-2.5 py-1.5 text-right align-top font-mono">
                  {formatMoney(line.amount)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td className="border border-slate-900 px-2 py-1.5 text-center align-top">
                1
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 align-top font-medium text-slate-900">
                {expense.title}
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 align-top text-slate-700">
                {expense.reference ?? expense.notes ?? '—'}
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 text-right align-top font-mono">
                {formatMoney(expense.amount)}
              </td>
            </tr>
          )}
          <tr className="font-bold text-slate-900">
            <td colSpan={3} className="border border-slate-900 px-2.5 py-1.5 text-right">
              Total Amount
            </td>
            <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
              {expense.currency} {formatMoney(expense.amount)}
            </td>
          </tr>
          {expense.advanceAmount > 0 && (
            <tr className="bg-slate-50 font-bold text-slate-900">
              <td colSpan={3} className="border border-slate-900 px-2.5 py-1.5 text-right">
                Net {netPayable >= 0 ? 'Payable' : 'Refundable'} (After Advance)
              </td>
              <td className="border border-slate-900 px-2.5 py-1.5 text-right font-mono">
                {expense.currency} {formatMoney(Math.abs(netPayable))}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="mt-3 text-xs font-bold text-slate-900">
        In Words:{' '}
        {expense.currency === 'BDT'
          ? bdtAmountToWords(expense.amount)
          : `USD ${formatMoney(expense.amount)} Only`}
      </p>

      <footer className="mt-16 grid grid-cols-3 gap-8 text-center text-xs font-medium text-slate-700">
        <div className="border-t border-slate-500 pt-2">Debtor / Receiver</div>
        <div className="border-t border-slate-500 pt-2">Accountant</div>
        <div className="border-t border-slate-500 pt-2">Authorized Signature</div>
      </footer>

      <PrintComplianceFooter />
    </PrintSheetShell>
  );
}
