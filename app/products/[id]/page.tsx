"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingBag, Store } from "lucide-react";
import { apiFetch, ApiError, formatDate, formatPrice, type Product } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/toaster";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending } = authClient.useSession();
  const isVendor = (session?.user as { role?: string } | undefined)?.role === "vendor";
  const warnedRef = React.useRef(false);

  // Vendors must not see pizza details or place orders — they only create
  // pizzas for admin approval. Warn with a toast and send them to create one.
  React.useEffect(() => {
    if (isPending || !isVendor || warnedRef.current) return;
    warnedRef.current = true;
    toast("Vendors cannot view pizza details or place orders. You can create pizzas for admin approval.", "error");
    router.replace("/dashboard/add-product");
  }, [isPending, isVendor, router, toast]);

  const [product, setProduct] = React.useState<Product | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [quantity, setQuantity] = React.useState(1);
  const [ordering, setOrdering] = React.useState(false);

  React.useEffect(() => {
    if (!id || isPending || isVendor) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Product>(`/api/products/${id}`, { auth: false });
        if (!cancelled) setProduct(data);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof ApiError ? e.message : "This dish is not available.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isPending, isVendor]);

  async function placeOrder() {
    if (isVendor) {
      toast("Vendors cannot place orders. You can create pizzas for admin approval.", "error");
      router.push("/dashboard/add-product");
      return;
    }
    if (!session?.user) {
      toast("Please log in to place an order.", "info");
      router.push("/login");
      return;
    }
    setOrdering(true);
    try {
      await apiFetch("/api/orders", { method: "POST", body: { productId: id, quantity } });
      toast("Order placed. The vendor will confirm it shortly.");
      router.push("/dashboard/my-orders");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not place the order.", "error");
    } finally {
      setOrdering(false);
    }
  }

  if (isVendor) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground">
          Vendors cannot view pizza details
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          As a vendor you create pizzas for admin approval — ordering is for customers.
        </p>
        <Link
          href="/dashboard/add-product"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Create a pizza for approval
        </Link>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-5 w-full animate-pulse rounded bg-muted" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground">
          This dish is not available
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "It may not be approved yet."}</p>
        <Link
          href="/browse"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="size-4" /> Back to Browse Pizzas
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
        <ArrowLeft className="size-4" /> Browse Pizzas
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center text-muted-foreground">No photo</div>
          )}
        </div>

        <div>
          <span className="inline-flex rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white">
            {product.category}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">{product.description}</p>

          <p className="mt-5 flex items-center gap-2 text-sm text-foreground">
            <Store className="size-4 text-red-700 dark:text-red-400" />
            <span className="font-semibold">{product.vendorName || "Local vendor"}</span>
            <span className="text-muted-foreground">· listed {formatDate(product.createdAt)}</span>
          </p>

          <p className="mt-6 font-display text-3xl font-extrabold text-red-800 dark:text-red-300">
            {formatPrice(product.price)}
            <span className="ml-2 text-sm font-medium text-muted-foreground">per serving</span>
          </p>

          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-semibold text-foreground">Quantity</span>
            <div className="flex items-center rounded-xl border border-border bg-card">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-foreground disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="size-4" />
              </button>
              <span className="w-10 text-center font-bold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="px-3 py-2.5 text-foreground"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <span className="text-sm text-muted-foreground">
              Total {formatPrice(product.price * quantity)}
            </span>
          </div>

          <button
            type="button"
            onClick={placeOrder}
            disabled={ordering}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50 sm:w-auto"
          >
            <ShoppingBag className="size-4" />
            {ordering ? "Placing order…" : "Order Now"}
          </button>
          <p className="mt-3 text-xs text-muted-foreground">
            Demo order — no online payment is taken. The vendor confirms your order in your dashboard.
          </p>
        </div>
      </div>
    </main>
  );
}
