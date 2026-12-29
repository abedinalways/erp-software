import type {
  ApiSuccessResponse,
  DashboardOverviewPayload,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<DashboardOverviewPayload, void>({
      query: () => '/dashboard/overview',
      transformResponse: (res: ApiSuccessResponse<DashboardOverviewPayload>) =>
        res.data,
      providesTags: [
        'Dashboard',
        'Orders',
        'Samples',
        'Production',
        'Delivery',
        'RawMaterials',
      ],
    }),
  }),
});

export const { useGetDashboardOverviewQuery } = dashboardApi;
