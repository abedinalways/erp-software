import { SetMetadata } from '@nestjs/common';

export const AUDITABLE_META_KEY = 'expotrims:auditable';

export interface AuditableMetadata {
  entityType: string;
  action: string;
}

export const Auditable = (entityType: string, action: string) =>
  SetMetadata(AUDITABLE_META_KEY, { entityType, action } satisfies AuditableMetadata);
