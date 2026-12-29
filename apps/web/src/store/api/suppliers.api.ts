import type {
  ApiSuccessResponse,
  CreateSupplierRequest,
  SupplierRecord,
  SupplierStatus,
  UpdateSupplierRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface SuppliersQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: SupplierStatus;
}

export const suppliersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSuppliers: builder.query<PaginatedList<SupplierRecord>, SuppliersQueryArgs>({
      query: (params) => ({ url: '/suppliers', params }),
      transformResponse: (res: ApiSuccessResponse<SupplierRecord[]>) => ({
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
      providesTags: ['Suppliers'],
    }),
    createSupplier: builder.mutation<SupplierRecord, CreateSupplierRequest>({
      query: (body) => ({ url: '/suppliers', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<SupplierRecord>) => res.data,
      invalidatesTags: ['Suppliers', 'AuditLogs'],
    }),
    updateSupplier: builder.mutation<
      SupplierRecord,
      { id: string; body: UpdateSupplierRequest }
    >({
      query: ({ id, body }) => ({
        url: `/suppliers/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierRecord>) => res.data,
      invalidatesTags: ['Suppliers', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
} = suppliersApi;
