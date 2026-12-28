import type {
  ApiSuccessResponse,
  CreateSampleRequest,
  SampleRequestRecord,
  SampleStatus,
  UpdateSampleRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface SamplesQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: SampleStatus;
  companyId?: string;
}

export const samplesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSamples: builder.query<PaginatedList<SampleRequestRecord>, SamplesQueryArgs>({
      query: (params) => ({
        url: '/samples',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<SampleRequestRecord[]>) => ({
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
      providesTags: ['Samples'],
    }),
    createSample: builder.mutation<SampleRequestRecord, CreateSampleRequest>({
      query: (body) => ({
        url: '/samples',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SampleRequestRecord>) => res.data,
      invalidatesTags: ['Samples', 'Companies', 'AuditLogs'],
    }),
    updateSample: builder.mutation<
      SampleRequestRecord,
      { id: string; body: UpdateSampleRequest }
    >({
      query: ({ id, body }) => ({
        url: `/samples/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SampleRequestRecord>) => res.data,
      invalidatesTags: ['Samples', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetSamplesQuery,
  useCreateSampleMutation,
  useUpdateSampleMutation,
} = samplesApi;
