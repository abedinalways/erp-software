import { EmployeesView } from '@/components/employees/employees-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function EmployeesPage() {
  return (
    <ErpShell>
      <EmployeesView />
    </ErpShell>
  );
}
