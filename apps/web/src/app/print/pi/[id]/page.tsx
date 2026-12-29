import { ProtectedRoute } from '@/components/auth/protected-route';
import { PiPrintSheet } from '@/components/pi/pi-print-sheet';

export default async function PrintPiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <PiPrintSheet piId={id} />
    </ProtectedRoute>
  );
}
