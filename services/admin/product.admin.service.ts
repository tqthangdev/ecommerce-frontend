import { api, ApiResponse } from "@/lib/api";
import { request } from "@/lib/request";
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
  request(
    api.post<ApiResponse<Product>>("/api/admin/products", payload),
    {} as Product,
  );

export type ProductUpdatePayload = Omit<ProductPayload, "variants">;

export const updateProduct = (
  id: number,
  payload: ProductUpdatePayload,
): Promise<Product> =>
  request(
    api.put<ApiResponse<Product>>(`/api/admin/products/${id}`, payload),
    {} as Product,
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
  request(
    api.post<ApiResponse<ProductVariant>>(
      `/api/admin/products/${productId}/variants`,
      payload,
    ),
    {} as ProductVariant,
  );

export const updateVariant = (
  variantId: number,
  payload: VariantPayload,
): Promise<ProductVariant> =>
  request(
    api.put<ApiResponse<ProductVariant>>(
      `/api/admin/products/variants/${variantId}`,
      payload,
    ),
    {} as ProductVariant,
  );

export const removeVariant = async (
  variantId: number,
): Promise<void> => {
  try {
    await api.delete(`/api/admin/products/variants/${variantId}`);
  } catch {
    // Preserve the existing best-effort behavior for variant cleanup.
  }
};

export const addImageByUrl = (
  productId: number,
  imageUrl: string,
): Promise<ProductImage> =>
  request(
    api.post<ApiResponse<ProductImage>>(
      `/api/admin/products/${productId}/images`,
      { imageUrl },
    ),
    {} as ProductImage,
  );

export const uploadImage = (
  productId: number,
  file: File,
): Promise<ProductImage> => {
  const formData = new FormData();
  formData.append("file", file);

  return request(
    api.post<ApiResponse<ProductImage>>(
      `/api/admin/products/${productId}/images`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    ),
    {} as ProductImage,
  );
};

export const removeImage = async (
  imageId: number,
): Promise<void> => {
  try {
    await api.delete(`/api/admin/products/images/${imageId}`);
  } catch {
    // Preserve the existing best-effort behavior for image cleanup.
  }
};

export const setPrimaryImage = (
  imageId: number,
): Promise<ProductImage> =>
  request(
    api.put<ApiResponse<ProductImage>>(
      `/api/admin/products/images/${imageId}/primary`,
    ),
    {} as ProductImage,
  );
