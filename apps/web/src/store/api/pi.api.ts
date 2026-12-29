import type {
  ApiSuccessResponse,
  CreatePiRequest,
  ProformaInvoiceDetailRecord,
  ProformaInvoiceRecord,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface PiQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  companyId?: string;
}

export const piApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProformaInvoices: builder.query<
      PaginatedList<ProformaInvoiceRecord>,
      PiQueryArgs
    >({
      query: (params) => ({
        url: '/pi',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<ProformaInvoiceRecord[]>) => ({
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
      providesTags: ['PI'],
    }),
    getProformaInvoiceById: builder.query<ProformaInvoiceDetailRecord, string>({
      query: (id) => `/pi/${id}`,
      transformResponse: (res: ApiSuccessResponse<ProformaInvoiceDetailRecord>) =>
        res.data,
      providesTags: (_res, _err, id) => [{ type: 'PI', id }, 'PI'],
    }),
    createProformaInvoice: builder.mutation<
      ProformaInvoiceDetailRecord,
      CreatePiRequest
    >({
      query: (body) => ({
        url: '/pi',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ProformaInvoiceDetailRecord>) =>
        res.data,
      invalidatesTags: ['PI', 'Orders', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetProformaInvoicesQuery,
  useGetProformaInvoiceByIdQuery,
  useCreateProformaInvoiceMutation,
} = piApi;
