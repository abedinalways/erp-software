import { ErpShell } from '@/components/layout/erp-shell';
import { BomView } from '@/components/manufacturing/bom-view';

export default function BomPage() {
  return (
    <ErpShell>
      <BomView />
    </ErpShell>
  );
}
