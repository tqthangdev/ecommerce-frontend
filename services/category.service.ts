import { api, ApiResponse } from "@/lib/api";
import { requestRequired } from "@/lib/request";
import { Category } from "@/types/category";

export async function getCategories(): Promise<Category[]> {
  const page = await requestRequired(
    api.get<ApiResponse<{ content: Category[] }>>("/api/categories"),
  );

  return page.content;
}
