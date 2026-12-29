import { ProtectedRoute } from '@/components/auth/protected-route';
import { OrderPrintSheet } from '@/components/orders/order-print-sheet';

export default async function PrintOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <OrderPrintSheet orderId={id} />
    </ProtectedRoute>
  );
}
