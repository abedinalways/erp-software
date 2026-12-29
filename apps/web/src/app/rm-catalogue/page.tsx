import { RmCatalogueView } from '@/components/catalogues/rm-catalogue-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function RmCataloguePage() {
  return (
    <ErpShell>
      <RmCatalogueView />
    </ErpShell>
  );
}
