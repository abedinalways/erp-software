import type { LcStatus } from '@expotrims/shared-types';
import { StatusBadge } from '@/components/ui/status-badge';

export const LC_STAGE_OPTIONS: { value: LcStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'OPENED', label: '1. Open' },
  { value: 'AMENDED', label: '2. Amended' },
  { value: 'DOCS_SUBMITTED', label: '3. Docs from factory' },
  { value: 'ACCEPTED', label: '4. Waiting acceptance / Accepted' },
  { value: 'MATURED', label: '5. Purchased / Matured' },
  { value: 'REALIZED', label: '6. Settled' },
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
  OPENED: 'Open',
  AMENDED: 'Amended',
  DOCS_SUBMITTED: 'Docs from factory',
  ACCEPTED: 'Accepted',
  MATURED: 'Purchased',
  REALIZED: 'Settled',
};

export function LcStageBadge({ status }: { status: LcStatus }) {
  return <StatusBadge label={STAGE_LABEL[status]} tone={STAGE_TONE[status]} />;
}
