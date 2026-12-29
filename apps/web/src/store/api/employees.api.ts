import type {
  ApiSuccessResponse,
  CreateEmployeeRequest,
  EmployeeItem,
  PaginatedMeta,
  UpdateEmployeeRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export interface EmployeesQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'blocked' | 'all';
}

export interface PaginatedList<T> {
  items: T[];
  meta: PaginatedMeta;
}

export const employeesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEmployees: builder.query<PaginatedList<EmployeeItem>, EmployeesQueryArgs>({
      query: (params) => ({
        url: '/employees',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<EmployeeItem[]>) => ({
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
      providesTags: ['Employees'],
    }),
    createEmployee: builder.mutation<EmployeeItem, CreateEmployeeRequest>({
      query: (body) => ({
        url: '/employees',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<EmployeeItem>) => res.data,
      invalidatesTags: ['Employees', 'AuditLogs'],
    }),
    updateEmployee: builder.mutation<
      EmployeeItem,
      { id: string; body: UpdateEmployeeRequest }
    >({
      query: ({ id, body }) => ({
        url: `/employees/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<EmployeeItem>) => res.data,
      invalidatesTags: ['Employees', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} = employeesApi;
