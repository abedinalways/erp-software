import type {
  ApiSuccessResponse,
  CreateWastageRequest,
  FinishedStockAdjustRequest,
  FinishedStockRecord,
  RmStockAdjustRequest,
  RmStockLotRecord,
  SellWastageRequest,
  WastageRecord,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface StockQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
}

export const inventoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRmStockLots: builder.query<PaginatedList<RmStockLotRecord>, StockQueryArgs>({
      query: (params) => ({ url: '/inventory/raw-materials', params }),
      transformResponse: (res: ApiSuccessResponse<RmStockLotRecord[]>) => ({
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
      providesTags: ['RawMaterials'],
    }),
    adjustRmStock: builder.mutation<RmStockLotRecord, RmStockAdjustRequest>({
      query: (body) => ({
        url: '/inventory/raw-materials/adjust',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<RmStockLotRecord>) => res.data,
      invalidatesTags: ['RawMaterials', 'AuditLogs'],
    }),
    getFinishedStock: builder.query<
      PaginatedList<FinishedStockRecord>,
      StockQueryArgs
    >({
      query: (params) => ({ url: '/inventory/finished-goods', params }),
      transformResponse: (res: ApiSuccessResponse<FinishedStockRecord[]>) => ({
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
      providesTags: ['Inventory'],
    }),
    adjustFinishedStock: builder.mutation<
      FinishedStockRecord,
      FinishedStockAdjustRequest
    >({
      query: (body) => ({
        url: '/inventory/finished-goods/adjust',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<FinishedStockRecord>) => res.data,
      invalidatesTags: ['Inventory', 'AuditLogs'],
    }),
    getWastage: builder.query<WastageRecord[], void>({
      query: () => '/inventory/wastage',
      transformResponse: (res: ApiSuccessResponse<WastageRecord[]>) => res.data,
      providesTags: ['Wastage'],
    }),
    addWastage: builder.mutation<WastageRecord, CreateWastageRequest>({
      query: (body) => ({ url: '/inventory/wastage', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<WastageRecord>) => res.data,
      invalidatesTags: ['Wastage', 'AuditLogs'],
    }),
    sellWastage: builder.mutation<
      WastageRecord,
      { id: string; body: SellWastageRequest }
    >({
      query: ({ id, body }) => ({
        url: `/inventory/wastage/${id}/sell`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<WastageRecord>) => res.data,
      invalidatesTags: ['Wastage', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetRmStockLotsQuery,
  useAdjustRmStockMutation,
  useGetFinishedStockQuery,
  useAdjustFinishedStockMutation,
  useGetWastageQuery,
  useAddWastageMutation,
  useSellWastageMutation,
} = inventoryApi;
