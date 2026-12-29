import { ErpShell } from '@/components/layout/erp-shell';
import { OrdersView } from '@/components/orders/orders-view';

export default function OrdersPage() {
  return (
    <ErpShell>
      <OrdersView />
    </ErpShell>
  );
}
