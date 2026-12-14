import { api, ApiResponse } from "@/lib/api";
import { request, requestRequired } from "@/lib/request";
import { Category } from "@/types/product";

interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}

export interface CategoryPayload {
  name: string;
  imageUrl?: string;
  description?: string;
  active?: boolean;
  slug?: string;
}

export const getCategories = async (): Promise<Category[]> => {
  const page = await requestRequired(
    api.get<ApiResponse<SpringPage<Category>>>("/api/admin/categories", {
      params: { page: 0, size: 50, sort: "name,asc" },
    }),
  );

  return page.content;
};

export const getCategoryById = (id: number) =>
  request(
    api.get<ApiResponse<Category>>(`/api/admin/categories/${id}`),
    {} as Category,
  );

export const createCategory = (payload: CategoryPayload) =>
  requestRequired(
    api.post<ApiResponse<Category>>("/api/admin/categories", payload),
  );

export const updateCategory = (id: number, payload: CategoryPayload) =>
  requestRequired(
    api.put<ApiResponse<Category>>(`/api/admin/categories/${id}`, payload),
  );

export const deleteCategory = async (id: number): Promise<void> => {
  const response = await api.delete<ApiResponse<null>>(
    `/api/admin/categories/${id}`,
  );

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Unable to delete category.");
  }
};
