"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import BrandTable from "@/components/admin/BrandTable";
import { getBrands } from "@/services/admin/brand.admin.service";
import { Brand } from "@/types/product";
import Loading from "@/components/ui/Loading";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getBrands();
      setBrands(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // The async loader owns its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Brands</h1>
        <Link href="/admin/brands/create" className="inline-flex min-h-10 items-center justify-center rounded-control border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          + Add Brand
        </Link>
      </div>
      <BrandTable brands={brands} onDeleted={load} />
    </div>
  );
}
