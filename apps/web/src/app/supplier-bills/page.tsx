import { ErpShell } from '@/components/layout/erp-shell';
import { PayablesView } from '@/components/accounts/payables-view';

export default function SupplierBillsPage() {
  return (
    <ErpShell>
      <PayablesView />
    </ErpShell>
  );
}
