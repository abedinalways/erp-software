import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { ApiSuccessResponse, AuthTokenResponse } from '@expotrims/shared-types';
import { Mutex } from 'async-mutex';
import { clearAuth, setCredentials } from '../slices/auth.slice';
import { getInMemoryAccessToken } from './token-store';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const refreshMutex = new Mutex();

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers) => {
    const token = getInMemoryAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  await refreshMutex.waitForUnlock();
  let result = await rawBaseQuery(args, api, extraOptions);

  const requestUrl = typeof args === 'string' ? args : args.url;
  const isAuthBypassRoute =
    requestUrl.startsWith('/auth/login') || requestUrl.startsWith('/auth/refresh');

  if (result.error && result.error.status === 401 && !isAuthBypassRoute) {
    if (!refreshMutex.isLocked()) {
      const release = await refreshMutex.acquire();
      try {
        const refreshResult = await rawBaseQuery(
          { url: '/auth/refresh', method: 'POST' },
          api,
          extraOptions,
        );

        const refreshBody = refreshResult.data as
          | ApiSuccessResponse<AuthTokenResponse>
          | undefined;

        if (refreshBody?.data?.accessToken && refreshBody.data.user) {
          api.dispatch(setCredentials(refreshBody.data));
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          api.dispatch(clearAuth());
        }
      } finally {
        release();
      }
    } else {
      await refreshMutex.waitForUnlock();
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const ERP_TAG_TYPES = [
  'Health',
  'Auth',
  'Sessions',
  'Dashboard',
  'Companies',
  'Samples',
  'Orders',
  'PI',
  'Processing',
  'Production',
  'Delivery',
  'Inventory',
  'RawMaterials',
  'Wastage',
  'Purchases',
  'Suppliers',
  'LC',
  'Bills',
  'BankAccounts',
  'Receivables',
  'Payables',
  'SupplierBills',
  'Expenses',
  'Reports',
  'Catalogue',
  'Employees',
  'Settings',
  'AuditLogs',
] as const;

export const baseApi = createApi({
  reducerPath: 'erpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ERP_TAG_TYPES,
  endpoints: () => ({}),
});
