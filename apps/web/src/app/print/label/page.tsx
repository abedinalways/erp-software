import { Suspense } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ThermalLabelPrint } from '@/components/print/thermal-label-print';

export default function PrintLabelPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Preparing sticker...</div>}>
        <ThermalLabelPrint />
      </Suspense>
    </ProtectedRoute>
  );
}
