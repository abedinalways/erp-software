import type {
  ApiSuccessResponse,
  ConsumeProductionRmRequest,
  CreateProductionOrderRequest,
  ProductionOrderRecord,
  ProductionStatus,
  RecordProductionOutputRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface ProductionQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProductionStatus;
  department?: string;
}

export const productionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductionOrders: builder.query<
      PaginatedList<ProductionOrderRecord>,
      ProductionQueryArgs
    >({
      query: (params) => ({ url: '/production', params }),
      transformResponse: (res: ApiSuccessResponse<ProductionOrderRecord[]>) => ({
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
      providesTags: ['Production'],
    }),
    createProductionOrder: builder.mutation<
      ProductionOrderRecord,
      CreateProductionOrderRequest
    >({
      query: (body) => ({ url: '/production', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<ProductionOrderRecord>) =>
        res.data,
      invalidatesTags: ['Production', 'Orders', 'AuditLogs'],
    }),
    consumeProductionRm: builder.mutation<
      ProductionOrderRecord,
      { id: string; body: ConsumeProductionRmRequest }
    >({
      query: ({ id, body }) => ({
        url: `/production/${id}/consume-rm`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ProductionOrderRecord>) =>
        res.data,
      invalidatesTags: ['Production', 'RawMaterials', 'AuditLogs'],
    }),
    recordProductionOutput: builder.mutation<
      ProductionOrderRecord,
      { id: string; body: RecordProductionOutputRequest }
    >({
      query: ({ id, body }) => ({
        url: `/production/${id}/output`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ProductionOrderRecord>) =>
        res.data,
      invalidatesTags: ['Production', 'Orders', 'Inventory', 'Wastage', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetProductionOrdersQuery,
  useCreateProductionOrderMutation,
  useConsumeProductionRmMutation,
  useRecordProductionOutputMutation,
} = productionApi;
