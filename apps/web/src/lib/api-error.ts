import type { ApiErrorResponse } from '@expotrims/shared-types';

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: unknown }).data as Partial<ApiErrorResponse> | undefined;
    if (data?.error?.message) {
      return data.error.message;
    }
  }
  return fallback;
}
