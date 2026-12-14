"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Flame, Sandwich, ShieldCheck, Pizza, Timer } from "lucide-react";
import { apiFetch, ApiError, type Product } from "@/lib/api";
import { ProductCard, ProductCardSkeleton } from "@/components/product-card";

export default function Home() {
  const [featured, setFeatured] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<{ products: Product[] }>("/api/products?limit=8&sort=newest", {
          auth: false,
        });
        if (!cancelled) setFeatured(data.products ?? []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof ApiError ? e.message : "Could not load dishes right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Hero — the stall itself: deep chilli red, big display type, dot pattern */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#3d0507] via-red-900 to-red-600 text-white">
        <div className="hero-pattern absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="flex flex-col items-start justify-center gap-6">
            <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Hot pizza,
              <br />
              delivered fast.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-red-50/85 sm:text-lg">
              Wood-fired crusts, bubbling mozzarella, sauce made fresh daily. Real
              local pizzerias, approved pizzas, ordered in seconds.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-red-900 shadow-lg transition hover:bg-red-50"
              >
                Browse Pizzas
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Sell your dish
              </Link>
            </div>
            <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm text-red-50/80">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4" /> Every dish admin-approved
              </div>
              <div className="flex items-center gap-2">
                <Timer className="size-4" /> Ordered in under a minute
              </div>
              <div className="flex items-center gap-2">
                <Flame className="size-4" /> Made fresh, never microwaved
              </div>
            </dl>
          </div>

          <div className="relative hidden items-center justify-center lg:flex" aria-hidden>
            <div className="grid rotate-2 grid-cols-2 gap-4">
              <div className="flex size-44 flex-col items-center justify-center gap-2 rounded-3xl bg-white/10 p-4 text-center ring-1 ring-white/25 backdrop-blur">
                <Pizza className="size-12" />
                <p className="font-display text-lg font-bold">Pizza</p>
                <p className="text-xs text-red-50/75">cheesy, saucy, straight from the oven</p>
              </div>
              <div className="mt-8 flex size-44 flex-col items-center justify-center gap-2 rounded-3xl bg-red-950/40 p-4 text-center ring-1 ring-white/25">
                <Sandwich className="size-12" />
                <p className="font-display text-lg font-bold">Sides</p>
                <p className="text-xs text-red-50/75">garlic bread, wings & more</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          What are you craving?
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/browse?category=Pizza"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-red-700/40"
          >
            <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-800 to-red-500 text-white">
              <Pizza className="size-7" />
            </span>
            <span>
              <span className="font-display block text-xl font-bold text-foreground">Pizza</span>
              <span className="text-sm text-muted-foreground">
                Hand-tossed, wood-fired and loaded — built to order.
              </span>
            </span>
            <ArrowRight className="ml-auto size-5 text-red-700 transition-transform group-hover:translate-x-1 dark:text-red-400" />
          </Link>
          <Link
            href="/browse?category=Sides"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-red-700/40"
          >
            <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-950 to-red-700 text-white">
              <Sandwich className="size-7" />
            </span>
            <span>
              <span className="font-display block text-xl font-bold text-foreground">Sides</span>
              <span className="text-sm text-muted-foreground">
                Garlic bread, wings, salads and drinks to round out your meal.
              </span>
            </span>
            <ArrowRight className="ml-auto size-5 text-red-700 transition-transform group-hover:translate-x-1 dark:text-red-400" />
          </Link>
        </div>
      </section>

      {/* Featured approved products */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            Fresh from the stalls
          </h2>
          <Link href="/browse" className="shrink-0 text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
            See all dishes
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-700/30 bg-red-700/5 p-6 text-sm text-red-800 dark:text-red-300">
            {error} Check that the API server is running, then refresh.
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <p className="font-display text-lg font-bold text-foreground">No approved dishes yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Vendors are getting their stalls ready. Once a dish is approved by
              admin, it shows up here.
            </p>
            <Link
              href="/signup"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              Join as a vendor
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* How ordering works */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <Step
            title="Pick a dish"
            text="Browse approved pizzas and sides from local pizzerias, filter by price, and open a dish to see its kitchen."
          />
          <Step
            title="Place your order"
            text="Choose a quantity and order. No online payment needed at this stage — this is a demo order, confirmed by the vendor."
          />
          <Step
            title="Track it in your dashboard"
            text="The vendor accepts your order and the status updates live in My Orders, from pending to completed."
          />
        </div>
      </section>
    </div>
  );
}

function Step({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-foreground">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}
