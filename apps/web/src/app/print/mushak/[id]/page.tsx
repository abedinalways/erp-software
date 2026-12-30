import { ProtectedRoute } from '@/components/auth/protected-route';
import { MushakPrint } from '@/components/bills/mushak-print';

export default async function PrintMushakPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <MushakPrint billId={id} />
    </ProtectedRoute>
  );
}
