"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { apiFetch, ApiError, type Paged, type Product } from "@/lib/api";
import { ProductCard, ProductCardSkeleton } from "@/components/product-card";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-red-700 focus:ring-3 focus:ring-red-700/20";

export default function BrowsePage() {
  return (
    <React.Suspense fallback={<BrowseShell />}>
      <BrowseInner />
    </React.Suspense>
  );
}

function BrowseShell() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="h-10 w-64 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}

function BrowseInner() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [products, setProducts] = React.useState<Product[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState(initialCategory);
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [sort, setSort] = React.useState("newest");

  const load = React.useCallback(
    async (nextPage: number) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", "12");
      if (search.trim()) params.set("search", search.trim());
      if (category === "Pizza" || category === "Sides") params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      params.set("sort", sort);
      try {
        const data = await apiFetch<{ products: Product[] } & Paged>(
          `/api/products?${params.toString()}`,
          { auth: false }
        );
        setProducts(data.products ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
        setPage(data.page ?? nextPage);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Could not load dishes.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    },
    [search, category, minPrice, maxPrice, sort]
  );

  // Debounce search/filter changes, then load page 1.
  React.useEffect(() => {
    const t = window.setTimeout(() => load(1), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Browse Pizzas
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
        Every approved pizza and side from our sellers. Pending dishes stay
        hidden until admin approves them.
      </p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by dish name…"
            className={`${inputClass} pl-9`}
            aria-label="Search by product name"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
          aria-label="Category"
        >
          <option value="All">All categories</option>
          <option value="Pizza">Pizza</option>
          <option value="Sides">Sides</option>
        </select>
        <input
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="Min price"
          inputMode="decimal"
          className={inputClass}
          aria-label="Minimum price"
        />
        <input
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="Max price"
          inputMode="decimal"
          className={inputClass}
          aria-label="Maximum price"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={inputClass}
          aria-label="Sort by"
        >
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        {loading ? "Loading dishes…" : `${total} dish${total === 1 ? "" : "es"} found`}
      </p>

      {error ? (
        <div className="mt-4 rounded-2xl border border-red-700/30 bg-red-700/5 p-6 text-sm text-red-800 dark:text-red-300">
          {error}
          <button
            type="button"
            onClick={() => load(page)}
            className="ml-3 font-bold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : !error && products.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <p className="font-display text-lg font-bold text-foreground">Nothing matches that craving</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Try a different name, or clear the price range and category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setMinPrice("");
              setMaxPrice("");
            }}
            className="mt-2 rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => load(page - 1)}
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => load(page + 1)}
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}
    </main>
  );
}
