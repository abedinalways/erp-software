import { ProtectedRoute } from '@/components/auth/protected-route';
import { ChallanPrintSheet } from '@/components/delivery/challan-print-sheet';

export default async function PrintChallanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <ChallanPrintSheet challanId={id} />
    </ProtectedRoute>
  );
}
