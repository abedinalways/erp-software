import type {
  AccountCategory,
  AccountTransferRecord,
  AddLcAmendmentPayload,
  ApiSuccessResponse,
  BankAccountRecord,
  BillStatus,
  BuyerBillRecord,
  CreateAccountTransferPayload,
  CreateBankAccountPayload,
  CreateBuyerBillPayload,
  CreateLcPayload,
  LcNegotiationPack,
  LcStatus,
  LetterOfCreditRecord,
  PaginatedResult,
  RecordBillPaymentPayload,
  UnbilledChallanOption,
  UpdateBankAccountPayload,
  UpdateLcStagePayload,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const commercialApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listBankAccounts: builder.query<
      BankAccountRecord[],
      { category?: AccountCategory; onlyLcEligible?: boolean } | void
    >({
      query: (params) => ({
        url: '/banking/accounts',
        params: params ?? undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<BankAccountRecord[]>) =>
        res.data,
      providesTags: ['BankAccounts'],
    }),

    createBankAccount: builder.mutation<
      BankAccountRecord,
      CreateBankAccountPayload
    >({
      query: (body) => ({
        url: '/banking/accounts',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BankAccountRecord>) =>
        res.data,
      invalidatesTags: ['BankAccounts'],
    }),

    updateBankAccount: builder.mutation<
      BankAccountRecord,
      { id: string; body: UpdateBankAccountPayload }
    >({
      query: ({ id, body }) => ({
        url: `/banking/accounts/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BankAccountRecord>) =>
        res.data,
      invalidatesTags: ['BankAccounts'],
    }),

    listAccountTransfers: builder.query<
      PaginatedResult<AccountTransferRecord>,
      { page?: number; limit?: number }
    >({
      query: (params) => ({
        url: '/banking/transfers',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<AccountTransferRecord[]>) => ({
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
      providesTags: ['BankAccounts'],
    }),

    createAccountTransfer: builder.mutation<
      AccountTransferRecord,
      CreateAccountTransferPayload
    >({
      query: (body) => ({
        url: '/banking/transfers',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<AccountTransferRecord>) =>
        res.data,
      invalidatesTags: ['BankAccounts'],
    }),

    listLcs: builder.query<
      PaginatedResult<LetterOfCreditRecord>,
      {
        page?: number;
        limit?: number;
        status?: LcStatus;
        companyId?: string;
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/lc',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<LetterOfCreditRecord[]>) => ({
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
      providesTags: ['LC'],
    }),

    getLcNegotiationPack: builder.query<LcNegotiationPack, string>({
      query: (id) => `/lc/${id}/negotiation-pack`,
      transformResponse: (res: ApiSuccessResponse<LcNegotiationPack>) =>
        res.data,
      providesTags: ['LC', 'Bills'],
    }),

    createLc: builder.mutation<LetterOfCreditRecord, CreateLcPayload>({
      query: (body) => ({
        url: '/lc',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<LetterOfCreditRecord>) =>
        res.data,
      invalidatesTags: ['LC', 'Dashboard'],
    }),

    updateLcStage: builder.mutation<
      LetterOfCreditRecord,
      { id: string; body: UpdateLcStagePayload }
    >({
      query: ({ id, body }) => ({
        url: `/lc/${id}/stage`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<LetterOfCreditRecord>) =>
        res.data,
      invalidatesTags: ['LC'],
    }),

    addLcAmendment: builder.mutation<
      LetterOfCreditRecord,
      { id: string; body: AddLcAmendmentPayload }
    >({
      query: ({ id, body }) => ({
        url: `/lc/${id}/amendments`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<LetterOfCreditRecord>) =>
        res.data,
      invalidatesTags: ['LC'],
    }),

    listBuyerBills: builder.query<
      PaginatedResult<BuyerBillRecord>,
      {
        page?: number;
        limit?: number;
        status?: BillStatus;
        companyId?: string;
        lcId?: string;
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/bills',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<BuyerBillRecord[]>) => ({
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
      providesTags: ['Bills'],
    }),

    getBuyerBillById: builder.query<BuyerBillRecord, string>({
      query: (id) => `/bills/${id}`,
      transformResponse: (res: ApiSuccessResponse<BuyerBillRecord>) => res.data,
      providesTags: ['Bills'],
    }),

    listUnbilledChallans: builder.query<
      UnbilledChallanOption[],
      string | undefined
    >({
      query: (companyId) => ({
        url: '/bills/unbilled-challans',
        params: companyId ? { companyId } : undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<UnbilledChallanOption[]>) =>
        res.data,
      providesTags: ['Bills', 'Delivery'],
    }),

    createBuyerBill: builder.mutation<BuyerBillRecord, CreateBuyerBillPayload>({
      query: (body) => ({
        url: '/bills',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BuyerBillRecord>) => res.data,
      invalidatesTags: ['Bills', 'Delivery', 'LC', 'Dashboard'],
    }),

    recordBillPayment: builder.mutation<
      BuyerBillRecord,
      { id: string; body: RecordBillPaymentPayload }
    >({
      query: ({ id, body }) => ({
        url: `/bills/${id}/payments`,
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BuyerBillRecord>) => res.data,
      invalidatesTags: ['Bills', 'BankAccounts', 'Dashboard'],
    }),

    cancelBuyerBill: builder.mutation<BuyerBillRecord, string>({
      query: (id) => ({
        url: `/bills/${id}/cancel`,
        method: 'PATCH',
      }),
      transformResponse: (res: ApiSuccessResponse<BuyerBillRecord>) => res.data,
      invalidatesTags: ['Bills', 'Delivery', 'LC'],
    }),
  }),
});

export const {
  useListBankAccountsQuery,
  useCreateBankAccountMutation,
  useUpdateBankAccountMutation,
  useListAccountTransfersQuery,
  useCreateAccountTransferMutation,
  useListLcsQuery,
  useGetLcNegotiationPackQuery,
  useCreateLcMutation,
  useUpdateLcStageMutation,
  useAddLcAmendmentMutation,
  useListBuyerBillsQuery,
  useGetBuyerBillByIdQuery,
  useListUnbilledChallansQuery,
  useCreateBuyerBillMutation,
  useRecordBillPaymentMutation,
  useCancelBuyerBillMutation,
} = commercialApi;
