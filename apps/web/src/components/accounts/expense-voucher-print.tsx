'use client';

import { Printer } from 'lucide-react';
import {
  PrintComplianceFooter,
  PrintLetterhead,
} from '@/components/print/print-letterhead';
import { Button } from '@/components/ui/button';
import { bdtAmountToWords } from '@/lib/bdt-words';
import { useGetExpenseByIdQuery } from '@/store/api/accounts.api';
import { useGetOrganizationQuery } from '@/store/api/organization.api';
import { EXPENSE_CATEGORY_LABEL } from './expense-categories';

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

  return (
    <div className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto max-w-4xl space-y-6 rounded-2xl bg-white p-10 shadow-sm print:max-w-none print:rounded-none print:p-6 print:shadow-none">
        <PrintLetterhead
          org={org}
          documentTitle={
            isConveyance ? 'Conveyance Claim Voucher' : 'Expense Payment Voucher'
          }
          documentNumber={expense.expenseNumber}
          action={
            <Button onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print Voucher
            </Button>
          }
        />

        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs sm:grid-cols-3">
          <div>
            <p className="text-slate-500">Voucher Date</p>
            <p className="font-mono font-bold text-slate-900">
              {new Date(expense.expenseDate).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Category / Heading</p>
            <p className="font-bold text-slate-900">
              {EXPENSE_CATEGORY_LABEL[expense.category] ?? expense.category}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Submitted By</p>
            <p className="font-bold text-slate-900">
              {expense.submittedBy ?? 'Accounts / Staff'}
              {expense.designation ? ` (${expense.designation})` : ''}
            </p>
          </div>
          {expense.advanceFrom && (
            <div>
              <p className="text-slate-500">Advance From</p>
              <p className="font-semibold text-slate-800">{expense.advanceFrom}</p>
            </div>
          )}
          {expense.advanceAmount > 0 && (
            <div>
              <p className="text-slate-500">Advance Taken</p>
              <p className="font-mono font-bold text-slate-900">
                {expense.currency}{' '}
                {expense.advanceAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          )}
          {expense.boughtFrom && (
            <div>
              <p className="text-slate-500">Bought From / Vendor</p>
              <p className="font-semibold text-slate-800">{expense.boughtFrom}</p>
            </div>
          )}
        </div>

        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-slate-300 bg-emerald-50/60 text-left text-slate-700">
              <th className="w-12 px-3 py-2 text-center">SL</th>
              <th className="px-3 py-2">Description of Expenditure</th>
              <th className="px-3 py-2">Remarks</th>
              <th className="w-32 px-3 py-2 text-right">
                Amount ({expense.currency})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expense.lineItems.length > 0 ? (
              expense.lineItems.map((line, index) => (
                <tr key={index}>
                  <td className="px-3 py-2 text-center font-mono">{index + 1}</td>
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {line.description}
                  </td>
                  <td className="px-3 py-2 text-slate-600">
                    {line.remarks ?? '—'}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold">
                    {line.amount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-3 py-2 text-center font-mono">1</td>
                <td className="px-3 py-2 font-medium text-slate-900">
                  {expense.title}
                </td>
                <td className="px-3 py-2 text-slate-600">
                  {expense.reference ?? expense.notes ?? '—'}
                </td>
                <td className="px-3 py-2 text-right font-mono font-semibold">
                  {expense.amount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900">
              <td colSpan={3} className="px-3 py-2.5 text-right">
                Total Amount
              </td>
              <td className="px-3 py-2.5 text-right font-mono text-sm">
                {expense.currency}{' '}
                {expense.amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </td>
            </tr>
            {expense.advanceAmount > 0 && (
              <tr className="bg-emerald-50/40 font-bold text-[#1e7e4e]">
                <td colSpan={3} className="px-3 py-2 text-right">
                  Net {netPayable >= 0 ? 'Payable' : 'Refundable'} (After Advance)
                </td>
                <td className="px-3 py-2 text-right font-mono">
                  {expense.currency}{' '}
                  {Math.abs(netPayable).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </td>
              </tr>
            )}
          </tfoot>
        </table>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-4 py-3 text-xs">
          <span className="font-bold text-slate-700">Amount in words: </span>
          <span className="font-semibold italic text-slate-900">
            {expense.currency === 'BDT'
              ? bdtAmountToWords(expense.amount)
              : `USD ${expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} Only`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-8 pt-14 text-center text-xs font-semibold text-slate-700">
          <div className="border-t border-slate-400 pt-2">Debtor / Receiver</div>
          <div className="border-t border-slate-400 pt-2">Accountant</div>
          <div className="border-t border-slate-400 pt-2">
            Authorized Signature
          </div>
        </div>

        <PrintComplianceFooter />
      </div>
    </div>
  );
}
