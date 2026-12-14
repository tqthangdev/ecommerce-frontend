import ProductSearch from "@/components/product/ProductSearch";
import ProductSort from "@/components/product/ProductSort";
import ProductFilter from "@/components/product/ProductFilter";
import ProductList from "@/components/product/ProductList";

type SearchParams = {
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  keyword?: string;
  page?: string;
};

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Shop all</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Products</h1>
          <p className="mt-2 text-sm text-slate-500">Browse the collection and find your next favorite.</p>
        </div>
        <ProductSearch />
      </div>

      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">Refine your selection</p>
        <ProductSort />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <ProductFilter />
        <div className="min-w-0">
          <ProductList
            keyword={params.keyword}
            categoryId={params.categoryId}
            minPrice={params.minPrice}
            maxPrice={params.maxPrice}
            sort={params.sort}
            page={params.page}
          />
        </div>
      </div>
    </main>
  );
}
