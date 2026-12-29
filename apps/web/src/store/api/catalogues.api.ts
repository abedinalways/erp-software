import type {
  ApiSuccessResponse,
  CreateItemCatalogueRequest,
  CreateRmCatalogueRequest,
  ItemCatalogueRecord,
  RmCatalogueRecord,
  UpdateItemCatalogueRequest,
  UpdateRmCatalogueRequest,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';
import type { PaginatedList } from './employees.api';

export interface CatalogueQueryArgs {
  page?: number;
  limit?: number;
  search?: string;
}

export const cataloguesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getItemCatalogue: builder.query<
      PaginatedList<ItemCatalogueRecord>,
      CatalogueQueryArgs
    >({
      query: (params) => ({
        url: '/item-catalogue',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<ItemCatalogueRecord[]>) => ({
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
      providesTags: ['Catalogue'],
    }),
    createItemCatalogue: builder.mutation<
      ItemCatalogueRecord,
      CreateItemCatalogueRequest
    >({
      query: (body) => ({
        url: '/item-catalogue',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ItemCatalogueRecord>) =>
        res.data,
      invalidatesTags: ['Catalogue', 'AuditLogs'],
    }),
    updateItemCatalogue: builder.mutation<
      ItemCatalogueRecord,
      { id: string; body: UpdateItemCatalogueRequest }
    >({
      query: ({ id, body }) => ({
        url: `/item-catalogue/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<ItemCatalogueRecord>) =>
        res.data,
      invalidatesTags: ['Catalogue', 'AuditLogs'],
    }),
    deleteItemCatalogue: builder.mutation<{ deleted: true }, string>({
      query: (id) => ({
        url: `/item-catalogue/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) => res.data,
      invalidatesTags: ['Catalogue', 'AuditLogs'],
    }),
    loadStandardTrims: builder.mutation<{ createdCount: number }, void>({
      query: () => ({
        url: '/item-catalogue/load-standard',
        method: 'POST',
      }),
      transformResponse: (res: ApiSuccessResponse<{ createdCount: number }>) =>
        res.data,
      invalidatesTags: ['Catalogue', 'AuditLogs'],
    }),
    getRmCatalogue: builder.query<
      PaginatedList<RmCatalogueRecord>,
      CatalogueQueryArgs
    >({
      query: (params) => ({
        url: '/rm-catalogue',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<RmCatalogueRecord[]>) => ({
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
      providesTags: ['RawMaterials'],
    }),
    createRmCatalogue: builder.mutation<
      RmCatalogueRecord,
      CreateRmCatalogueRequest
    >({
      query: (body) => ({
        url: '/rm-catalogue',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<RmCatalogueRecord>) => res.data,
      invalidatesTags: ['RawMaterials', 'AuditLogs'],
    }),
    updateRmCatalogue: builder.mutation<
      RmCatalogueRecord,
      { id: string; body: UpdateRmCatalogueRequest }
    >({
      query: ({ id, body }) => ({
        url: `/rm-catalogue/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<RmCatalogueRecord>) => res.data,
      invalidatesTags: ['RawMaterials', 'AuditLogs'],
    }),
    deleteRmCatalogue: builder.mutation<{ deleted: true }, string>({
      query: (id) => ({
        url: `/rm-catalogue/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) => res.data,
      invalidatesTags: ['RawMaterials', 'AuditLogs'],
    }),
  }),
});

export const {
  useGetItemCatalogueQuery,
  useCreateItemCatalogueMutation,
  useUpdateItemCatalogueMutation,
  useDeleteItemCatalogueMutation,
  useLoadStandardTrimsMutation,
  useGetRmCatalogueQuery,
  useCreateRmCatalogueMutation,
  useUpdateRmCatalogueMutation,
  useDeleteRmCatalogueMutation,
} = cataloguesApi;
