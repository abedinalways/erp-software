import { FinishedGoodsView } from '@/components/inventory/finished-goods-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function InventoryPage() {
  return (
    <ErpShell>
      <FinishedGoodsView />
    </ErpShell>
  );
}
