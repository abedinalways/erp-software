import { ErpShell } from '@/components/layout/erp-shell';
import { OrderForm } from '@/components/orders/order-form';

export default function NewOrderPage() {
  return (
    <ErpShell>
      <OrderForm />
    </ErpShell>
  );
}
