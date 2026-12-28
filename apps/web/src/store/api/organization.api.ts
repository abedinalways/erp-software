import type {
  ApiSuccessResponse,
  OrganizationProfile,
  UpdateOrganizationRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const organizationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrganization: builder.query<OrganizationProfile, void>({
      query: () => '/organization',
      transformResponse: (res: ApiSuccessResponse<OrganizationProfile>) =>
        res.data,
      providesTags: ['Settings'],
    }),
    updateOrganization: builder.mutation<
      OrganizationProfile,
      UpdateOrganizationRequest
    >({
      query: (body) => ({
        url: '/organization',
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<OrganizationProfile>) =>
        res.data,
      invalidatesTags: ['Settings'],
    }),
  }),
});

export const { useGetOrganizationQuery, useUpdateOrganizationMutation } =
  organizationApi;
