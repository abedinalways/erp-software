import { ProtectedRoute } from '@/components/auth/protected-route';
import { LcNegotiationPrint } from '@/components/lc/lc-negotiation-print';

export default async function PrintLcPackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ProtectedRoute>
      <LcNegotiationPrint lcId={id} />
    </ProtectedRoute>
  );
}
