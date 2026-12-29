import { AuditLogsView } from '@/components/audit/audit-logs-view';
import { ErpShell } from '@/components/layout/erp-shell';

export default function AuditLogsPage() {
  return (
    <ErpShell>
      <AuditLogsView />
    </ErpShell>
  );
}
