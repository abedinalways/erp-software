import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const refreshMutex = new Mutex();

/**
 * In-memory access token holder (Phase 1 wires auth slice + silent refresh).
 * Never stores raw JWTs in localStorage to prevent XSS session hijacking.
 */
let inMemoryAccessToken: string | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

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

  if (result.error && result.error.status === 401) {
    if (!refreshMutex.isLocked()) {
      const release = await refreshMutex.acquire();
      try {
        const refreshResult = await rawBaseQuery(
          { url: '/auth/refresh', method: 'POST' },
          api,
          extraOptions,
        );

        const refreshData = refreshResult.data as
          | { success: true; data: { accessToken?: string } }
          | undefined;

        if (refreshData?.data?.accessToken) {
          setInMemoryAccessToken(refreshData.data.accessToken);
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          setInMemoryAccessToken(null);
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
