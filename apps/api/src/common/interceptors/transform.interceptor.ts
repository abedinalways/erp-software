import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { ApiSuccessResponse, PaginatedMeta } from '@expotrims/shared-types';
import { Observable, map } from 'rxjs';

interface MaybePaginatedPayload {
  items: unknown;
  meta: PaginatedMeta;
}

function isPaginatedPayload(value: unknown): value is MaybePaginatedPayload {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'items' in value &&
    'meta' in value &&
    typeof (value as MaybePaginatedPayload).meta === 'object' &&
    (value as MaybePaginatedPayload).meta !== null
  );
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<unknown>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<unknown>> {
    return next.handle().pipe(
      map((payload) => {
        const timestamp = new Date().toISOString();

        if (isPaginatedPayload(payload)) {
          return {
            success: true as const,
            data: payload.items,
            meta: payload.meta,
            timestamp,
          };
        }

        return {
          success: true as const,
          data: payload,
          timestamp,
        };
      }),
    );
  }
}
