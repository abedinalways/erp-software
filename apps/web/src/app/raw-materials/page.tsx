import { RmStockView } from '@/components/inventory/rm-stock-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function RawMaterialsStockPage() {
  return (
    <ErpShell>
      <RmStockView />
    </ErpShell>
  );
}
