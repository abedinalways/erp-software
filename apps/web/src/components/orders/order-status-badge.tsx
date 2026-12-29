import type { OrderStatus } from '@expotrims/shared-types';
import { StatusBadge } from '@/components/ui/status-badge';

const STATUS_TONE: Record<OrderStatus, 'success' | 'warning' | 'danger' | 'neutral'> = {
  DRAFT: 'neutral',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'success',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'danger',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <StatusBadge
      label={status.replace(/_/g, ' ')}
      tone={STATUS_TONE[status]}
    />
  );
}
