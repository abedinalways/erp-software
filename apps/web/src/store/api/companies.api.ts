import type {
  ApiSuccessResponse,
  CompanyContactRecord,
  CompanyDetailRecord,
  CompanyRecord,
  CompanyStatus,
  CreateCompanyContactRequest,
  CreateCompanyRequest,
  UpdateCompanyRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface CompaniesQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: CompanyStatus;
}

export const companiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCompanies: builder.query<PaginatedList<CompanyRecord>, CompaniesQueryArgs>({
      query: (params) => ({
        url: '/companies',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<CompanyRecord[]>) => ({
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
    getCompanyById: builder.query<CompanyDetailRecord, string>({
      query: (id) => `/companies/${id}`,
      transformResponse: (res: ApiSuccessResponse<CompanyDetailRecord>) => res.data,
      providesTags: (_res, _err, id) => [{ type: 'Companies', id }, 'Companies'],
    }),
    createCompany: builder.mutation<CompanyDetailRecord, CreateCompanyRequest>({
      query: (body) => ({
        url: '/companies',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<CompanyDetailRecord>) => res.data,
      invalidatesTags: ['Companies', 'AuditLogs'],
    }),
    updateCompany: builder.mutation<
      CompanyDetailRecord,
      { id: string; body: UpdateCompanyRequest }
    >({
      query: ({ id, body }) => ({
        url: `/companies/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<CompanyDetailRecord>) => res.data,
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Companies', id },
        'Companies',
        'AuditLogs',
      ],
    }),
    addCompanyContact: builder.mutation<
      CompanyContactRecord,
      { companyId: string; body: CreateCompanyContactRequest }
    >({
      query: ({ companyId, body }) => ({
        url: `/companies/${companyId}/contacts`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<CompanyContactRecord>) =>
        res.data,
      invalidatesTags: (_res, _err, { companyId }) => [
        { type: 'Companies', id: companyId },
        'Companies',
        'AuditLogs',
      ],
    }),
    removeCompanyContact: builder.mutation<
      { deleted: true },
      { companyId: string; contactId: string }
    >({
      query: ({ companyId, contactId }) => ({
        url: `/companies/${companyId}/contacts/${contactId}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) => res.data,
      invalidatesTags: (_res, _err, { companyId }) => [
        { type: 'Companies', id: companyId },
        'Companies',
        'AuditLogs',
      ],
    }),
  }),
});

export const {
  useGetCompaniesQuery,
  useGetCompanyByIdQuery,
  useCreateCompanyMutation,
  useUpdateCompanyMutation,
  useAddCompanyContactMutation,
  useRemoveCompanyContactMutation,
} = companiesApi;
