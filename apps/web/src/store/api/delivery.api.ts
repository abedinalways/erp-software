import type {
  ApiSuccessResponse,
  CreateDeliveryChallanRequest,
  DeliveryChallanRecord,
  DeliveryStatus,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface DeliveryQueryArgs {
  page?: number;
  limit?: number;
  status?: DeliveryStatus;
  search?: string;
}

export const deliveryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDeliveryChallans: builder.query<
      PaginatedList<DeliveryChallanRecord>,
      DeliveryQueryArgs
    >({
      query: (params) => ({ url: '/delivery/challans', params }),
      transformResponse: (res: ApiSuccessResponse<DeliveryChallanRecord[]>) => ({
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
      providesTags: ['Delivery'],
    }),
    getDeliveryChallanById: builder.query<DeliveryChallanRecord, string>({
      query: (id) => `/delivery/challans/${id}`,
      transformResponse: (res: ApiSuccessResponse<DeliveryChallanRecord>) =>
        res.data,
      providesTags: (_res, _err, id) => [{ type: 'Delivery', id }, 'Delivery'],
    }),
    createDeliveryChallan: builder.mutation<
      DeliveryChallanRecord,
      CreateDeliveryChallanRequest
    >({
      query: (body) => ({ url: '/delivery/challans', method: 'POST', body }),
      transformResponse: (res: ApiSuccessResponse<DeliveryChallanRecord>) =>
        res.data,
      invalidatesTags: ['Delivery', 'Orders', 'AuditLogs'],
    }),
    markChallanDelivered: builder.mutation<
      DeliveryChallanRecord,
      {
        id: string;
        rejections?: { challanItemId: string; rejectedQty: number }[];
      }
    >({
      query: ({ id, rejections }) => ({
        url: `/delivery/challans/${id}/delivered`,
        method: 'PATCH',
        body: rejections && rejections.length > 0 ? { rejections } : {},
      }),
      transformResponse: (res: ApiSuccessResponse<DeliveryChallanRecord>) =>
        res.data,
      invalidatesTags: ['Delivery', 'Orders', 'Processing', 'Wastage', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetDeliveryChallansQuery,
  useGetDeliveryChallanByIdQuery,
  useCreateDeliveryChallanMutation,
  useMarkChallanDeliveredMutation,
} = deliveryApi;
