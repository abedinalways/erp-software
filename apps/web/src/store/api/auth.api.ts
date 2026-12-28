import type {
  ApiSuccessResponse,
  AuthTokenResponse,
  AuthUser,
  ChangePasswordRequest,
  LoginRequest,
  UpdateProfileRequest,
  UserSessionItem,
} from '@expotrims/shared-types';
import { clearAuth, setCredentials, setUser } from '../slices/auth.slice';
import { baseApi } from './base-api';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthTokenResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<AuthTokenResponse>) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setCredentials(data));
      },
      invalidatesTags: ['Auth', 'Sessions'],
    }),
    refreshSession: builder.mutation<AuthTokenResponse, void>({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
      }),
      transformResponse: (res: ApiSuccessResponse<AuthTokenResponse>) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          dispatch(clearAuth());
        }
      },
    }),
    logout: builder.mutation<{ loggedOut: true }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      transformResponse: (res: ApiSuccessResponse<{ loggedOut: true }>) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearAuth());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    logoutAll: builder.mutation<{ loggedOutAll: true }, void>({
      query: () => ({
        url: '/auth/logout-all',
        method: 'POST',
      }),
      transformResponse: (res: ApiSuccessResponse<{ loggedOutAll: true }>) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearAuth());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    getMe: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      transformResponse: (res: ApiSuccessResponse<AuthUser>) => res.data,
      providesTags: ['Auth'],
    }),
    updateProfile: builder.mutation<AuthUser, UpdateProfileRequest>({
      query: (body) => ({
        url: '/auth/profile',
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<AuthUser>) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled;
        dispatch(setUser(data));
      },
      invalidatesTags: ['Auth'],
    }),
    changePassword: builder.mutation<{ passwordChanged: true }, ChangePasswordRequest>({
      query: (body) => ({
        url: '/auth/change-password',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<{ passwordChanged: true }>) =>
        res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        dispatch(clearAuth());
        dispatch(baseApi.util.resetApiState());
      },
    }),
    getSessions: builder.query<UserSessionItem[], void>({
      query: () => '/auth/sessions',
      transformResponse: (res: ApiSuccessResponse<UserSessionItem[]>) => res.data,
      providesTags: ['Sessions'],
    }),
    revokeSession: builder.mutation<{ revoked: true }, string>({
      query: (sessionId) => ({
        url: `/auth/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ revoked: true }>) => res.data,
      invalidatesTags: ['Sessions'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRefreshSessionMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useGetMeQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useGetSessionsQuery,
  useRevokeSessionMutation,
} = authApi;
