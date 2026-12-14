import { api, ApiResponse } from "@/lib/api";
import { requestRequired } from "@/lib/request";
import { Product } from "@/types/product";

export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
};

export interface ProductPage {
  content: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export function getProducts(
  params?: ProductQuery,
): Promise<ProductPage> {
  return requestRequired(
    api.get<ApiResponse<ProductPage>>("/api/products/search", {
      params,
    }),
  );
}

export function getProductBySlug(
  slug: string,
): Promise<Product> {
  return requestRequired(
    api.get<ApiResponse<Product>>(`/api/products/${slug}`),
  );
}
