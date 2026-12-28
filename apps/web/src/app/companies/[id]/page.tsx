import { CompanyDetailView } from '@/components/companies/company-detail-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <ErpShell>
      <CompanyDetailView companyId={id} />
    </ErpShell>
  );
}
