import { ItemCatalogueView } from '@/components/catalogues/item-catalogue-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function ItemCataloguePage() {
  return (
    <ErpShell>
      <ItemCatalogueView />
    </ErpShell>
  );
}
