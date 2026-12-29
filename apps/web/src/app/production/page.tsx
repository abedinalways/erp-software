import { ErpShell } from '@/components/layout/erp-shell';
import { ProductionView } from '@/components/production/production-view';

export default function ProductionPage() {
  return (
    <ErpShell>
      <ProductionView />
    </ErpShell>
  );
}
