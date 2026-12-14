import Link from "next/link";
import { Pizza } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#220607] px-6 pt-12 pb-6 text-red-50">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <p className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-red-400 text-white">
                <Pizza className="size-5" />
              </span>
              PizzaHub
            </p>
            <p className="mt-3 max-w-64 text-xs leading-5 text-red-100/60">
              Hot, fresh pizza from local pizzerias near you.
              Straight from the oven to your door.
            </p>
          </div>
          <nav className="flex gap-14 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-bold">Marketplace</p>
              <Link href="/browse" className="text-red-100/60 hover:text-white">Browse Pizzas</Link>
              <Link href="/browse?category=Sides" className="text-red-100/60 hover:text-white">Sides</Link>
              <Link href="/browse?category=Pizza" className="text-red-100/60 hover:text-white">Pizza</Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-bold">Account</p>
              <Link href="/login" className="text-red-100/60 hover:text-white">Login</Link>
              <Link href="/signup" className="text-red-100/60 hover:text-white">Sign up as vendor</Link>
              <Link href="/dashboard" className="text-red-100/60 hover:text-white">Dashboard</Link>
            </div>
          </nav>
        </div>
        <div className="mt-10 border-t border-white/10 pt-5">
          <p className="text-[11px] text-red-100/45">
            © 2026 PizzaHub. Baked fresh daily, delivered hot.
          </p>
        </div>
      </div>
    </footer>
  );
}
