import { WastageView } from '@/components/inventory/wastage-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function WastagePage() {
  return (
    <ErpShell>
      <WastageView />
    </ErpShell>
  );
}
