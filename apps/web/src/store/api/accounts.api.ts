import type {
  ApiSuccessResponse,
  BillStatus,
  CreateExpensePayload,
  CreateSupplierBillPayload,
  ExpenseAnalyticsResponse,
  ExpenseCategory,
  ExpenseRecord,
  PaginatedResult,
  PayablesOverview,
  ReceivablesOverview,
  RecordSupplierPaymentPayload,
  SupplierBillRecord,
  UnbilledGrnOption,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const accountsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReceivablesOverview: builder.query<ReceivablesOverview, void>({
      query: () => '/accounts/receivables',
      transformResponse: (res: ApiSuccessResponse<ReceivablesOverview>) =>
        res.data,
      providesTags: ['Receivables', 'Bills'],
    }),

    getPayablesOverview: builder.query<PayablesOverview, void>({
      query: () => '/accounts/payables',
      transformResponse: (res: ApiSuccessResponse<PayablesOverview>) =>
        res.data,
      providesTags: ['Payables', 'SupplierBills', 'Purchases'],
    }),

    listSupplierBills: builder.query<
      PaginatedResult<SupplierBillRecord>,
      {
        page?: number;
        limit?: number;
        status?: BillStatus;
        supplierId?: string;
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/supplier-bills',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierBillRecord[]>) => ({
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
      providesTags: ['SupplierBills'],
    }),

    listUnbilledGrns: builder.query<UnbilledGrnOption[], string | undefined>({
      query: (supplierId) => ({
        url: '/supplier-bills/unbilled-grns',
        params: supplierId ? { supplierId } : undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<UnbilledGrnOption[]>) =>
        res.data,
      providesTags: ['SupplierBills', 'Purchases'],
    }),

    createSupplierBill: builder.mutation<
      SupplierBillRecord,
      CreateSupplierBillPayload
    >({
      query: (body) => ({
        url: '/supplier-bills',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierBillRecord>) =>
        res.data,
      invalidatesTags: ['SupplierBills', 'Payables', 'Purchases'],
    }),

    recordSupplierPayment: builder.mutation<
      SupplierBillRecord,
      { id: string; body: RecordSupplierPaymentPayload }
    >({
      query: ({ id, body }) => ({
        url: `/supplier-bills/${id}/payments`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierBillRecord>) =>
        res.data,
      invalidatesTags: ['SupplierBills', 'Payables', 'BankAccounts'],
    }),

    cancelSupplierBill: builder.mutation<SupplierBillRecord, string>({
      query: (id) => ({
        url: `/supplier-bills/${id}/cancel`,
        method: 'PATCH',
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierBillRecord>) =>
        res.data,
      invalidatesTags: ['SupplierBills', 'Payables', 'Purchases'],
    }),

    listExpenses: builder.query<
      PaginatedResult<ExpenseRecord>,
      {
        page?: number;
        limit?: number;
        category?: ExpenseCategory;
        month?: string;
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/expenses',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<ExpenseRecord[]>) => ({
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
      providesTags: ['Expenses'],
    }),

    getExpenseAnalytics: builder.query<
      ExpenseAnalyticsResponse,
      string | undefined
    >({
      query: (month) => ({
        url: '/expenses/analytics',
        params: month ? { month } : undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<ExpenseAnalyticsResponse>) =>
        res.data,
      providesTags: ['Expenses'],
    }),

    getExpenseById: builder.query<ExpenseRecord, string>({
      query: (id) => `/expenses/${id}`,
      transformResponse: (res: ApiSuccessResponse<ExpenseRecord>) => res.data,
      providesTags: ['Expenses'],
    }),

    createExpense: builder.mutation<ExpenseRecord, CreateExpensePayload>({
      query: (body) => ({
        url: '/expenses',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ExpenseRecord>) => res.data,
      invalidatesTags: ['Expenses', 'BankAccounts'],
    }),

    deleteExpense: builder.mutation<{ deleted: true }, string>({
      query: (id) => ({
        url: `/expenses/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) =>
        res.data,
      invalidatesTags: ['Expenses', 'BankAccounts'],
    }),
  }),
});

export const {
  useGetReceivablesOverviewQuery,
  useGetPayablesOverviewQuery,
  useListSupplierBillsQuery,
  useListUnbilledGrnsQuery,
  useCreateSupplierBillMutation,
  useRecordSupplierPaymentMutation,
  useCancelSupplierBillMutation,
  useListExpensesQuery,
  useGetExpenseAnalyticsQuery,
  useGetExpenseByIdQuery,
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
} = accountsApi;
