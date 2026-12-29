import { ErpShell } from '@/components/layout/erp-shell';
import { ExpensesView } from '@/components/accounts/expenses-view';

export default function ExpensesPage() {
  return (
    <ErpShell>
      <ExpensesView />
    </ErpShell>
  );
}
