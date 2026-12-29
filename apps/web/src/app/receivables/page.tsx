import { ErpShell } from '@/components/layout/erp-shell';
import { ReceivablesView } from '@/components/accounts/receivables-view';

export default function ReceivablesPage() {
  return (
    <ErpShell>
      <ReceivablesView />
    </ErpShell>
  );
}
