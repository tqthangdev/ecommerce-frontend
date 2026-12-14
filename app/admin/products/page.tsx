"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import ProductTable from "@/components/admin/ProductTable";
import { getProducts } from "@/services/admin/product.admin.service";
import { Product } from "@/types/product";
import Loading from "@/components/ui/Loading";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProducts();
      setProducts(result.content);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Products</h1>
        <Link href="/admin/products/create" className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800">
          + Add Product
        </Link>
      </div>
      <ProductTable products={products} onDeleted={load} />
    </div>
  );
}
