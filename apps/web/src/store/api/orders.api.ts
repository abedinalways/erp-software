import type {
  ApiSuccessResponse,
  CreateOrderRequest,
  OrderStatus,
  OrderStatusTransitionRequest,
  SalesOrderDetailRecord,
  SalesOrderRecord,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface OrdersQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus;
  companyId?: string;
}

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<PaginatedList<SalesOrderRecord>, OrdersQueryArgs>({
      query: (params) => ({
        url: '/orders',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<SalesOrderRecord[]>) => ({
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
      providesTags: ['Orders'],
    }),
    getOrderById: builder.query<SalesOrderDetailRecord, string>({
      query: (id) => `/orders/${id}`,
      transformResponse: (res: ApiSuccessResponse<SalesOrderDetailRecord>) =>
        res.data,
      providesTags: (_res, _err, id) => [{ type: 'Orders', id }, 'Orders'],
    }),
    createOrder: builder.mutation<SalesOrderDetailRecord, CreateOrderRequest>({
      query: (body) => ({
        url: '/orders',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SalesOrderDetailRecord>) =>
        res.data,
      invalidatesTags: ['Orders', 'AuditLogs'],
    }),
    transitionOrderStatus: builder.mutation<
      SalesOrderDetailRecord,
      { id: string; body: OrderStatusTransitionRequest }
    >({
      query: ({ id, body }) => ({
        url: `/orders/${id}/status`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SalesOrderDetailRecord>) =>
        res.data,
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Orders', id },
        'Orders',
        'AuditLogs',
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useTransitionOrderStatusMutation,
} = ordersApi;
