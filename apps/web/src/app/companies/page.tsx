import { CompaniesView } from '@/components/companies/companies-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function CompaniesPage() {
  return (
    <ErpShell>
      <CompaniesView />
    </ErpShell>
  );
}
