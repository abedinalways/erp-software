import type {
  AllocateInventoryPayload,
  ApiSuccessResponse,
  BuyingHouseRecord,
  CompanyStatus,
  CreateBuyingHousePayload,
  OrderProcessingStage,
  PaginatedResult,
  PiStatementRow,
  ProcessingItemRecord,
  RouteToProductionPayload,
  RouteToPurchasePayload,
  UpdateBuyingHousePayload,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const workflowApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listBuyingHouses: builder.query<
      PaginatedResult<BuyingHouseRecord>,
      { page?: number; limit?: number; status?: CompanyStatus; search?: string }
    >({
      query: (params) => ({ url: '/buying-houses', params }),
      transformResponse: (res: ApiSuccessResponse<BuyingHouseRecord[]>) => ({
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
      providesTags: ['Companies'],
    }),

    createBuyingHouse: builder.mutation<
      BuyingHouseRecord,
      CreateBuyingHousePayload
    >({
      query: (body) => ({ url: '/buying-houses', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<BuyingHouseRecord>) =>
        res.data,
      invalidatesTags: ['Companies'],
    }),

    updateBuyingHouse: builder.mutation<
      BuyingHouseRecord,
      { id: string; body: UpdateBuyingHousePayload }
    >({
      query: ({ id, body }) => ({
        url: `/buying-houses/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BuyingHouseRecord>) =>
        res.data,
      invalidatesTags: ['Companies'],
    }),

    listProcessingItems: builder.query<
      PaginatedResult<ProcessingItemRecord>,
      {
        page?: number;
        limit?: number;
        stage?: OrderProcessingStage;
        search?: string;
      }
    >({
      query: (params) => ({ url: '/processing', params }),
      transformResponse: (res: ApiSuccessResponse<ProcessingItemRecord[]>) => ({
        items: res.data,
        meta: res.meta ?? {
          page: 1,
          limit: 25,
          total: res.data.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }),
      providesTags: ['Processing', 'Orders', 'Production', 'Purchases', 'Inventory'],
    }),

    routeToProduction: builder.mutation<
      { jobNumber: string },
      { itemId: string; body: RouteToProductionPayload }
    >({
      query: ({ itemId, body }) => ({
        url: `/processing/${itemId}/production`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<{ jobNumber: string }>) =>
        res.data,
      invalidatesTags: ['Processing', 'Production', 'Orders', 'Dashboard'],
    }),

    routeToPurchase: builder.mutation<
      { poNumber: string },
      { itemId: string; body: RouteToPurchasePayload }
    >({
      query: ({ itemId, body }) => ({
        url: `/processing/${itemId}/purchase`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<{ poNumber: string }>) =>
        res.data,
      invalidatesTags: ['Processing', 'Purchases', 'Orders', 'Dashboard'],
    }),

    allocateInventory: builder.mutation<
      { allocated: number },
      { itemId: string; body: AllocateInventoryPayload }
    >({
      query: ({ itemId, body }) => ({
        url: `/processing/${itemId}/allocate-stock`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<{ allocated: number }>) =>
        res.data,
      invalidatesTags: ['Processing', 'Inventory', 'Orders', 'Delivery'],
    }),

    completeProcessingOrder: builder.mutation<{ completed: true }, string>({
      query: (orderId) => ({
        url: `/processing/orders/${orderId}/complete`,
        method: 'PATCH',
      }),
      transformResponse: (res: ApiSuccessResponse<{ completed: true }>) =>
        res.data,
      invalidatesTags: ['Processing', 'Orders', 'Dashboard'],
    }),

    getPiStatement: builder.query<PiStatementRow[], void>({
      query: () => '/pi/statement',
      transformResponse: (res: ApiSuccessResponse<PiStatementRow[]>) =>
        res.data,
      providesTags: ['PI', 'LC', 'Bills', 'Delivery'],
    }),
  }),
});

export const {
  useListBuyingHousesQuery,
  useCreateBuyingHouseMutation,
  useUpdateBuyingHouseMutation,
  useListProcessingItemsQuery,
  useRouteToProductionMutation,
  useRouteToPurchaseMutation,
  useAllocateInventoryMutation,
  useCompleteProcessingOrderMutation,
  useGetPiStatementQuery,
} = workflowApi;
