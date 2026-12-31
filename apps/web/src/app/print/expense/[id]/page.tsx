import { ProtectedRoute } from '@/components/auth/protected-route';
import { ExpenseVoucherPrint } from '@/components/accounts/expense-voucher-print';

export default async function PrintExpenseVoucherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <ExpenseVoucherPrint expenseId={id} />
    </ProtectedRoute>
  );
}
