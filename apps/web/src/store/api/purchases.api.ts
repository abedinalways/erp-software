import type {
  ApiSuccessResponse,
  CreatePurchaseOrderRequest,
  PurchaseKind,
  PurchaseOrderRecord,
  PurchaseStatus,
  ReceivePurchaseRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface PurchasesQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  kind?: PurchaseKind;
  status?: PurchaseStatus;
}

export const purchasesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPurchases: builder.query<
      PaginatedList<PurchaseOrderRecord>,
      PurchasesQueryArgs
    >({
      query: (params) => ({ url: '/purchases', params }),
      transformResponse: (res: ApiSuccessResponse<PurchaseOrderRecord[]>) => ({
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
      providesTags: ['Purchases'],
    }),
    createPurchase: builder.mutation<
      PurchaseOrderRecord,
      CreatePurchaseOrderRequest
    >({
      query: (body) => ({ url: '/purchases', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<PurchaseOrderRecord>) => res.data,
      invalidatesTags: ['Purchases', 'Suppliers', 'AuditLogs'],
    }),
    receivePurchase: builder.mutation<
      PurchaseOrderRecord,
      { id: string; body: ReceivePurchaseRequest }
    >({
      query: ({ id, body }) => ({
        url: `/purchases/${id}/receive`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<PurchaseOrderRecord>) => res.data,
      invalidatesTags: ['Purchases', 'RawMaterials', 'Inventory', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetPurchasesQuery,
  useCreatePurchaseMutation,
  useReceivePurchaseMutation,
} = purchasesApi;
