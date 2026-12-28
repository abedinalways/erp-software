import type {
  ApiSuccessResponse,
  SystemHealthPayload,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSystemHealth: builder.query<SystemHealthPayload, void>({
      query: () => '/health',
      transformResponse: (
        response: ApiSuccessResponse<SystemHealthPayload>,
      ) => response.data,
      providesTags: ['Health'],
    }),
  }),
});

export const { useGetSystemHealthQuery } = healthApi;
