import { api, ApiResponse } from "@/lib/api";
import { request, requestRequired } from "@/lib/request";
import { Product, ProductImage, ProductVariant } from "@/types/product";
import { PageResponse } from "@/types/api";

export interface ProductPayload {
  name: string;
  description: string;
  categoryId: number;
  brandId: number;
  active: boolean;
  featured: boolean;
  variants: VariantPayload[];
}

export interface VariantPayload {
  sku: string;
  color: string;
  size: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
  active?: boolean;
}

export const getProducts = async (
  page = 0,
  size = 10,
  active?: boolean,
): Promise<PageResponse<Product>> => {
  const response = await api.get<ApiResponse<PageResponse<Product>>>(
    "/api/admin/products",
    {
      params: { page, size, ...(active === undefined ? {} : { active }) },
    },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || "Unable to load products.");
  }

  return response.data.data;
};

export const getProductById = (id: number): Promise<Product> =>
  request(
    api.get<ApiResponse<Product>>(`/api/admin/products/${id}`),
    {} as Product,
  );

export const createProduct = (
  payload: ProductPayload,
): Promise<Product> =>
  requestRequired(
    api.post<ApiResponse<Product>>("/api/admin/products", payload),
  );

export type ProductUpdatePayload = Omit<ProductPayload, "variants">;

export const updateProduct = (
  id: number,
  payload: ProductUpdatePayload,
): Promise<Product> =>
  requestRequired(
    api.put<ApiResponse<Product>>(`/api/admin/products/${id}`, payload),
  );

export const deleteProduct = async (id: number): Promise<void> => {
  const response = await api.delete<ApiResponse<null>>(
    `/api/admin/products/${id}`,
  );

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Unable to delete product.");
  }
};

export const addVariant = (
  productId: number,
  payload: VariantPayload,
): Promise<ProductVariant> =>
  requestRequired(
    api.post<ApiResponse<ProductVariant>>(
      `/api/admin/products/${productId}/variants`,
      payload,
    ),
  );

export const updateVariant = (
  variantId: number,
  payload: VariantPayload,
): Promise<ProductVariant> =>
  requestRequired(
    api.put<ApiResponse<ProductVariant>>(
      `/api/admin/products/variants/${variantId}`,
      payload,
    ),
  );

export const removeVariant = async (
  variantId: number,
): Promise<void> => {
  const response = await api.delete<ApiResponse<null>>(
    `/api/admin/products/variants/${variantId}`,
  );

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Unable to remove variant.");
  }
};

export const addImageByUrl = (
  productId: number,
  imageUrl: string,
): Promise<ProductImage> =>
  requestRequired(
    api.post<ApiResponse<ProductImage>>(
      `/api/admin/products/${productId}/images`,
      { imageUrl },
    ),
  );

export const uploadImage = (
  productId: number,
  file: File,
): Promise<ProductImage> => {
  const formData = new FormData();
  formData.append("file", file);

  return requestRequired(
    api.post<ApiResponse<ProductImage>>(
      `/api/admin/products/${productId}/images`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    ),
  );
};

export const removeImage = async (
  imageId: number,
): Promise<void> => {
  const response = await api.delete<ApiResponse<null>>(
    `/api/admin/products/images/${imageId}`,
  );

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Unable to remove image.");
  }
};

export const setPrimaryImage = (
  imageId: number,
): Promise<ProductImage> =>
  requestRequired(
    api.put<ApiResponse<ProductImage>>(
      `/api/admin/products/images/${imageId}/primary`,
    ),
  );
