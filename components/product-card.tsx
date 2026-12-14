"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Store } from "lucide-react";
import { formatPrice, type Product } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/toaster";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const isVendor = (session?.user as { role?: string } | undefined)?.role === "vendor";

  // Vendors must not open pizza details or order — they only create pizzas
  // for admin approval. Intercept the click with a toast warning.
  function handleDetailClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!isVendor) return;
    event.preventDefault();
    toast("Vendors cannot view pizza details or place orders. You can create pizzas for admin approval.", "error");
    router.push("/dashboard/add-product");
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-red-700/40 hover:shadow-md dark:hover:border-red-400/40">
      <Link href={`/products/${product.id}`} className="block" onClick={handleDetailClick}>
        <div className="relative aspect-[16/10] overflow-hidden bg-red-950/5 dark:bg-red-400/5">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No photo yet
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-red-700 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {product.category}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={`/products/${product.id}`} onClick={handleDetailClick}>
          <h3 className="font-display text-lg font-bold leading-snug text-foreground group-hover:text-red-800 dark:group-hover:text-red-300">
            {product.name}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Store className="size-3.5" />
          {product.vendorName || "Local vendor"}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="font-display text-xl font-extrabold text-red-800 dark:text-red-300">
            {formatPrice(product.price)}
          </p>
          <Link
            href={`/products/${product.id}`}
            onClick={handleDetailClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            Order Now
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
