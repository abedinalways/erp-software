'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Car,
  FileText,
  ListChecks,
  PenLine,
  Plus,
  RotateCcw,
  Send,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { bdtAmountToWords } from '@/lib/bdt-words';
import { useCreateExpenseMutation } from '@/store/api/accounts.api';
import { useListBankAccountsQuery } from '@/store/api/commercial.api';
import { useAppSelector } from '@/store/hooks';

interface ClaimRow {
  key: string;
  description: string;
  amount: string;
  remarks: string;
}

function makeRow(): ClaimRow {
  return { key: crypto.randomUUID(), description: '', amount: '', remarks: '' };
}

const ADVANCE_SOURCES = [
  'Accounts Dept.',
  'Petty Cash Vault',
  'Admin Dept.',
  'Factory Cash Counter',
  'No Advance Taken',
];

export function ConveyanceClaimForm() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [createExpense, { isLoading }] = useCreateExpenseMutation();
  const { data: accounts = [] } = useListBankAccountsQuery();

  const [expenseDate, setExpenseDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [advanceFrom, setAdvanceFrom] = useState('Accounts Dept.');
  const [advanceAmount, setAdvanceAmount] = useState('0');
  const [submittedBy, setSubmittedBy] = useState(user?.fullName ?? '');
  const [designation, setDesignation] = useState(user?.designation ?? '');
  const [heading, setHeading] = useState('Conveyance');
  const [bankAccountId, setBankAccountId] = useState('');
  const [rows, setRows] = useState<ClaimRow[]>(() => [
    makeRow(),
    makeRow(),
    makeRow(),
  ]);
  const [error, setError] = useState<string | null>(null);

  const bdtAccounts = accounts.filter((a) => a.isActive && a.currency === 'BDT');

  const totalAmount = rows.reduce(
    (sum, r) => sum + (Number(r.amount) > 0 ? Number(r.amount) : 0),
    0,
  );
  const numericAdvance = Math.max(0, Number(advanceAmount) || 0);
  const netPayable = Number((totalAmount - numericAdvance).toFixed(2));

  function updateRow(key: string, patch: Partial<ClaimRow>) {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }

  function handleReset() {
    setAdvanceAmount('0');
    setBankAccountId('');
    setRows([makeRow(), makeRow(), makeRow()]);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const validLines = rows
      .filter((r) => r.description.trim() && Number(r.amount) > 0)
      .map((r) => ({
        description: r.description.trim(),
        amount: Number(r.amount),
        remarks: r.remarks.trim() || undefined,
      }));

    if (validLines.length === 0) {
      setError('Add at least one travel/conveyance line item with an amount.');
      return;
    }

    try {
      const created = await createExpense({
        category: 'CONVEYANCE',
        title: `${heading.trim() || 'Conveyance'} — ${submittedBy.trim() || 'Staff'} (${validLines.length} trips)`,
        expenseDate: new Date(expenseDate).toISOString(),
        currency: 'BDT',
        amount: Number(totalAmount.toFixed(2)),
        bankAccountId: bankAccountId || undefined,
        submittedBy: submittedBy.trim() || undefined,
        designation: designation.trim() || undefined,
        advanceFrom,
        advanceAmount: numericAdvance,
        lineItems: validLines,
      }).unwrap();
      router.push(`/print/expense/${created.id}`);
    } catch {
      setError('Could not submit conveyance claim. Check account balance or fields.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        href="/expenses"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Expenses
      </Link>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-white to-emerald-50/50 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--erp-accent)] text-white shadow-xs">
              <Car className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                Conveyance Claim Form
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Official Travel &amp; Transportation Expense · ExpoTrims Industries Ltd.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-xs">
            <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
              <Calendar className="h-3.5 w-3.5 text-[var(--erp-accent)]" />
              <span>Date:</span>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="font-mono text-xs text-slate-900 outline-none"
              />
            </label>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">
              <FileText className="h-3 w-3" />
              Voucher No: Auto-generated
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Advance From
              </span>
              <select
                value={advanceFrom}
                onChange={(e) => setAdvanceFrom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[var(--erp-accent)] focus:bg-white focus:outline-none"
              >
                {ADVANCE_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Advance Taken — B.D.T. (৳)
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={advanceAmount}
                onChange={(e) => setAdvanceAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-[var(--erp-accent)] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Submitted By
              </span>
              <input
                type="text"
                required
                placeholder="Employee full name"
                value={submittedBy}
                onChange={(e) => setSubmittedBy(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[var(--erp-accent)] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                Designation
              </span>
              <input
                type="text"
                placeholder="e.g. Merchandiser / Executive"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[var(--erp-accent)] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                Heading
              </span>
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[var(--erp-accent)] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Pay From Account (Optional)
              </span>
              <select
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[var(--erp-accent)] focus:outline-none"
              >
                <option value="">Record claim only (no auto-debit)</option>
                {bdtAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (৳{acc.currentBalance.toLocaleString()})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ListChecks className="h-4 w-4 text-[var(--erp-accent)]" />
                Expense Details
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRows((prev) => [...prev, makeRow()])}
                className="px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-emerald-50/70 text-[11px] font-bold text-slate-700">
                  <tr>
                    <th className="w-12 px-3 py-2.5 text-center">SL</th>
                    <th className="px-3 py-2.5">Description of Expenditure *</th>
                    <th className="w-36 px-3 py-2.5 text-right">Amount (৳) *</th>
                    <th className="w-52 px-3 py-2.5">Remarks</th>
                    <th className="w-12 px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {rows.map((row, idx) => (
                    <tr key={row.key}>
                      <td className="px-3 py-2 text-center font-mono text-xs font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          placeholder="e.g. Office to Savar Factory / Gazipur..."
                          value={row.description}
                          onChange={(e) =>
                            updateRow(row.key, { description: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-[var(--erp-accent)] focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0"
                          value={row.amount}
                          onChange={(e) =>
                            updateRow(row.key, { amount: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-right font-mono text-xs font-semibold text-slate-900 focus:border-[var(--erp-accent)] focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          placeholder="-"
                          value={row.remarks}
                          onChange={(e) =>
                            updateRow(row.key, { remarks: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:border-[var(--erp-accent)] focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          disabled={rows.length <= 1}
                          onClick={() =>
                            setRows((prev) =>
                              prev.length > 1
                                ? prev.filter((r) => r.key !== row.key)
                                : prev,
                            )
                          }
                          aria-label="Delete row"
                          className="cursor-pointer rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-emerald-50/40 px-4 py-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRows((prev) => [...prev, makeRow()])}
                  className="px-3 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Row
                </Button>

                <div className="flex flex-wrap items-center gap-5 text-xs">
                  {numericAdvance > 0 && (
                    <span className="text-slate-600">
                      Net {netPayable >= 0 ? 'Payable' : 'Refundable'}:{' '}
                      <strong className="font-mono text-slate-900">
                        ৳ {Math.abs(netPayable).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </strong>
                    </span>
                  )}
                  <span className="text-sm font-bold text-slate-800">
                    Total Amount:{' '}
                    <span className="ml-1 font-mono text-base font-extrabold text-[var(--erp-accent)]">
                      ৳ {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <PenLine className="h-3.5 w-3.5 text-[var(--erp-accent)]" />
              Amount in words (৳):
            </span>
            <span className="font-semibold italic text-slate-900">
              {bdtAmountToWords(totalAmount)}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {['Debtor / Receiver', 'Accountant', 'Authorized Signature'].map(
              (role) => (
                <div
                  key={role}
                  className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-4 py-6 text-center"
                >
                  <p className="text-xs font-bold text-slate-700">{role}</p>
                  <div className="mx-auto mt-8 w-36 border-b border-slate-300" />
                  <p className="mt-1.5 text-[10px] text-slate-400">
                    Sign on printed voucher
                  </p>
                </div>
              ),
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button type="submit" isLoading={isLoading}>
              <Send className="h-4 w-4" />
              Submit Claim &amp; Print Voucher
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
