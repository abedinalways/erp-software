import { ErpShell } from '@/components/layout/erp-shell';
import { PurchasesView } from '@/components/purchases/purchases-view';

export default function PurchasePage() {
  return (
    <ErpShell>
      <PurchasesView />
    </ErpShell>
  );
}
