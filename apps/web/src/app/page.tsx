import { ProtectedRoute } from '@/components/auth/protected-route';
import { WorkspaceHome } from '@/components/dashboard/workspace-home';

export default function HomePage() {
  return (
    <ProtectedRoute>
      <WorkspaceHome />
    </ProtectedRoute>
  );
}
