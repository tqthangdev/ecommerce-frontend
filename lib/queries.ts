import { getCategories as getPublicCategories } from "@/services/category.service";
import {
  getProductBySlug,
  getProducts as getPublicProducts,
  ProductQuery,
} from "@/services/product.service";
import { getCategories as getAdminCategories } from "@/services/admin/category.admin.service";
import { getProducts as getAdminProducts } from "@/services/admin/product.admin.service";
import type { QueryClient } from "@tanstack/react-query";

const ONE_MINUTE = 60 * 1000;
const ADMIN_PRODUCT_PAGE_SIZE = 100;

export const queryKeys = {
  products: {
    all: ["products"] as const,
    list: (params: ProductQuery) => ["products", "list", params] as const,
  },
  productDetails: {
    all: ["product-detail"] as const,
    bySlug: (slug: string) => ["product-detail", slug] as const,
  },
  publicCategories: {
    all: ["categories", "public"] as const,
  },
  adminProducts: {
    all: ["admin", "products"] as const,
    list: (page: number, size: number, active?: boolean) =>
      ["admin", "products", "list", { page, size, active }] as const,
    allProducts: ["admin", "products", "all"] as const,
  },
  adminCategories: {
    all: ["admin", "categories"] as const,
  },
};

export function publicCategoriesQuery() {
  return {
    queryKey: queryKeys.publicCategories.all,
    queryFn: getPublicCategories,
    staleTime: 5 * ONE_MINUTE,
  };
}

export function productsQuery(params: ProductQuery) {
  const normalizedParams: ProductQuery = {
    ...params,
    page: params.page ?? 0,
    size: params.size ?? 12,
  };

  return {
    queryKey: queryKeys.products.list(normalizedParams),
    queryFn: () => getPublicProducts(normalizedParams),
    staleTime: ONE_MINUTE,
  };
}

export function productDetailQuery(slug: string) {
  return {
    queryKey: queryKeys.productDetails.bySlug(slug),
    queryFn: () => getProductBySlug(slug),
    staleTime: ONE_MINUTE,
    enabled: !!slug,
  };
}

export function adminProductsQuery(
  page: number,
  size: number,
  active?: boolean,
) {
  return {
    queryKey: queryKeys.adminProducts.list(page, size, active),
    queryFn: async () => {
      const result = await getAdminProducts(page, size, active);
      const lastPage = Math.max(0, result.totalPages - 1);

      // A deletion can make the requested page disappear; return the last valid page.
      if (result.totalPages === 0 && page > 0) {
        return { ...result, page: 0 };
      }
      if (result.totalPages > 0 && page > lastPage) {
        return getAdminProducts(lastPage, size, active);
      }

      return result;
    },
    // A clamped response belongs to another page; don't reuse it as fresh data for this key.
    staleTime: (query: { state: { data: { page: number } | undefined } }) =>
      query.state.data?.page === page ? 30 * 1000 : 0,
  };
}

export function adminAllProductsQuery() {
  return {
    queryKey: queryKeys.adminProducts.allProducts,
    queryFn: async () => {
      const firstPage = await getAdminProducts(0, ADMIN_PRODUCT_PAGE_SIZE);
      if (firstPage.totalPages <= 1) return firstPage.content;

      const remainingPages = await Promise.all(
        Array.from(
          { length: firstPage.totalPages - 1 },
          (_, index) => getAdminProducts(index + 1, ADMIN_PRODUCT_PAGE_SIZE),
        ),
      );

      return [
        ...firstPage.content,
        ...remainingPages.flatMap((page) => page.content),
      ];
    },
    staleTime: 30 * 1000,
  };
}

export function adminCategoriesQuery() {
  return {
    queryKey: queryKeys.adminCategories.all,
    queryFn: getAdminCategories,
    staleTime: ONE_MINUTE,
  };
}

export async function invalidateProductQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.productDetails.all }),
  ]);
}

export async function invalidateCategoryQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.publicCategories.all }),
    invalidateProductQueries(queryClient),
  ]);
}
