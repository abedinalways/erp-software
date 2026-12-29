import { ErpShell } from '@/components/layout/erp-shell';
import { BankingView } from '@/components/banking/banking-view';

export default function BankingPage() {
  return (
    <ErpShell>
      <BankingView />
    </ErpShell>
  );
}
