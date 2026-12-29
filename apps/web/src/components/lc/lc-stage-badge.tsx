import type { LcStatus } from '@expotrims/shared-types';
import { StatusBadge } from '@/components/ui/status-badge';

export const LC_STAGE_OPTIONS: { value: LcStatus; label: string }[] = [
  { value: 'DRAFT', label: '1. Draft' },
  { value: 'OPENED', label: '2. Opened' },
  { value: 'AMENDED', label: '3. Amended' },
  { value: 'DOCS_SUBMITTED', label: '4. Docs Submitted' },
  { value: 'ACCEPTED', label: '5. Accepted' },
  { value: 'MATURED', label: '6. Matured' },
  { value: 'REALIZED', label: '7. Realized' },
];

const STAGE_TONE: Record<LcStatus, 'neutral' | 'warning' | 'success' | 'danger'> = {
  DRAFT: 'neutral',
  OPENED: 'warning',
  AMENDED: 'warning',
  DOCS_SUBMITTED: 'warning',
  ACCEPTED: 'warning',
  MATURED: 'danger',
  REALIZED: 'success',
};

const STAGE_LABEL: Record<LcStatus, string> = {
  DRAFT: 'Draft',
  OPENED: 'Opened',
  AMENDED: 'Amended',
  DOCS_SUBMITTED: 'Docs Submitted',
  ACCEPTED: 'Accepted',
  MATURED: 'Matured',
  REALIZED: 'Realized',
};

export function LcStageBadge({ status }: { status: LcStatus }) {
  return <StatusBadge label={STAGE_LABEL[status]} tone={STAGE_TONE[status]} />;
}
