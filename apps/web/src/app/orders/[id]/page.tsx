import { ErpShell } from '@/components/layout/erp-shell';
import { OrderDetailView } from '@/components/orders/order-detail-view';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ErpShell>
      <OrderDetailView orderId={id} />
    </ErpShell>
  );
}
