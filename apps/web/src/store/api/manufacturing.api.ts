import type {
  ApiSuccessResponse,
  BomCalculationResult,
  BomRecipeRecord,
  CreateLabDipPayload,
  CreateSupplierCertificatePayload,
  LabDipRecord,
  LabDipStatus,
  SupplierCertificateRecord,
  UpdateLabDipStatusPayload,
  UpsertBomRecipePayload,
} from '@expotrims/shared-types';
import { baseApi } from './base-api';

export const manufacturingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listBomRecipes: builder.query<BomRecipeRecord[], string | undefined>({
      query: (itemCatalogueId) => ({
        url: '/manufacturing/bom',
        params: itemCatalogueId ? { itemCatalogueId } : undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<BomRecipeRecord[]>) =>
        res.data,
      providesTags: ['Catalogue', 'Production'],
    }),

    calculateBom: builder.query<
      BomCalculationResult,
      { itemCatalogueId: string; orderQty: number }
    >({
      query: (params) => ({
        url: '/manufacturing/bom/calculate',
        params,
      }),
      transformResponse: (res: ApiSuccessResponse<BomCalculationResult>) =>
        res.data,
      providesTags: ['Catalogue', 'RawMaterials'],
    }),

    upsertBomRecipe: builder.mutation<BomRecipeRecord, UpsertBomRecipePayload>({
      query: (body) => ({
        url: '/manufacturing/bom',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<BomRecipeRecord>) => res.data,
      invalidatesTags: ['Catalogue', 'Production'],
    }),

    deleteBomRecipe: builder.mutation<{ deleted: true }, string>({
      query: (id) => ({
        url: `/manufacturing/bom/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) =>
        res.data,
      invalidatesTags: ['Catalogue', 'Production'],
    }),

    listLabDips: builder.query<LabDipRecord[], LabDipStatus | undefined>({
      query: (status) => ({
        url: '/manufacturing/lab-dips',
        params: status ? { status } : undefined,
      }),
      transformResponse: (res: ApiSuccessResponse<LabDipRecord[]>) => res.data,
      providesTags: ['Samples'],
    }),

    createLabDip: builder.mutation<LabDipRecord, CreateLabDipPayload>({
      query: (body) => ({
        url: '/manufacturing/lab-dips',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<LabDipRecord>) => res.data,
      invalidatesTags: ['Samples'],
    }),

    updateLabDipStatus: builder.mutation<
      LabDipRecord,
      { id: string; body: UpdateLabDipStatusPayload }
    >({
      query: ({ id, body }) => ({
        url: `/manufacturing/lab-dips/${id}/status`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<LabDipRecord>) => res.data,
      invalidatesTags: ['Samples'],
    }),

    listSupplierCertificates: builder.query<
      SupplierCertificateRecord[],
      string | undefined
    >({
      query: (supplierId) => ({
        url: '/manufacturing/certificates',
        params: supplierId ? { supplierId } : undefined,
      }),
      transformResponse: (
        res: ApiSuccessResponse<SupplierCertificateRecord[]>,
      ) => res.data,
      providesTags: ['Suppliers'],
    }),

    addSupplierCertificate: builder.mutation<
      SupplierCertificateRecord,
      CreateSupplierCertificatePayload
    >({
      query: (body) => ({
        url: '/manufacturing/certificates',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SupplierCertificateRecord>) =>
        res.data,
      invalidatesTags: ['Suppliers'],
    }),

    deleteSupplierCertificate: builder.mutation<{ deleted: true }, string>({
      query: (id) => ({
        url: `/manufacturing/certificates/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (res: ApiSuccessResponse<{ deleted: true }>) =>
        res.data,
      invalidatesTags: ['Suppliers'],
    }),
  }),
});

export const {
  useListBomRecipesQuery,
  useCalculateBomQuery,
  useUpsertBomRecipeMutation,
  useDeleteBomRecipeMutation,
  useListLabDipsQuery,
  useCreateLabDipMutation,
  useUpdateLabDipStatusMutation,
  useListSupplierCertificatesQuery,
  useAddSupplierCertificateMutation,
  useDeleteSupplierCertificateMutation,
} = manufacturingApi;
