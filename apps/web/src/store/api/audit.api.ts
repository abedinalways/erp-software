import type { ApiSuccessResponse, AuditLogItem } from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface AuditQueryArgs {
  page?: number;
  limit?: number;
  entityType?: string;
}

export const auditApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<PaginatedList<AuditLogItem>, AuditQueryArgs>({
      query: (params) => ({
        url: '/audit-logs',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<AuditLogItem[]>) => ({
        items: res.data,
        meta: res.meta ?? {
          page: 1,
          limit: 20,
          total: res.data.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }),
      providesTags: ['AuditLogs'],
    }),
  }),
});

export const { useGetAuditLogsQuery } = auditApi;
