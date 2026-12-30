import type {
  ApiSuccessResponse,
  BondRegisterSummary,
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
    getBondRegister: builder.query<BondRegisterSummary, void>({
      query: () => '/reports/bond-register',
      transformResponse: (res: ApiSuccessResponse<BondRegisterSummary>) =>
        res.data,
      providesTags: ['Reports', 'RawMaterials', 'LC'],
    }),
  }),
});

export const { useGetExecutiveMisQuery, useGetBondRegisterQuery } = reportsApi;
