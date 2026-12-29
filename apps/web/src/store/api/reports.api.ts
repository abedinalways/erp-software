import type {
  ApiSuccessResponse,
  ExecutiveMisReport,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getExecutiveMis: builder.query<ExecutiveMisReport, void>({
      query: () => '/reports/mis',
      transformResponse: (res: ApiSuccessResponse<ExecutiveMisReport>) =>
        res.data,
      providesTags: ['Reports', 'Orders', 'Bills', 'LC', 'Expenses'],
    }),
  }),
});

export const { useGetExecutiveMisQuery } = reportsApi;
