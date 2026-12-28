import { WorkspaceHome } from '@/components/dashboard/workspace-home';
import { ErpShell } from '@/components/layout/erp-shell';

export default function HomePage() {
  return (
    <ErpShell>
      <WorkspaceHome />
    </ErpShell>
  );
}
