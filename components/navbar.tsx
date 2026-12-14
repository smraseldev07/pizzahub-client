"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Pizza, type LucideIcon } from "lucide-react";

import { authClient, type AppUser } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const user = session?.user as AppUser | undefined;

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-700 to-red-500 text-white shadow-sm">
            <Pizza className="size-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
            Pizza<span className="text-red-700 dark:text-red-400">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm font-semibold text-foreground hover:text-red-700 dark:hover:text-red-400">
            Home
          </Link>
          <Link href="/browse" className="text-sm font-semibold text-foreground hover:text-red-700 dark:hover:text-red-400">
            Browse Pizzas
          </Link>
          {user ? (
            <Link href="/dashboard" className="text-sm font-semibold text-foreground hover:text-red-700 dark:hover:text-red-400">
              Dashboard
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isPending ? null : user ? (
            <SignedInMenu user={user} onSignOut={handleSignOut} />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-red-700 hover:text-red-700 sm:block dark:hover:text-red-400"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
      <nav className="flex items-center gap-5 border-t border-border px-4 py-2 md:hidden">
        <Link href="/" className="text-xs font-bold text-foreground">Home</Link>
        <Link href="/browse" className="text-xs font-bold text-foreground">Browse Pizzas</Link>
        {user ? (
          <Link href="/dashboard" className="text-xs font-bold text-red-700 dark:text-red-400">Dashboard</Link>
        ) : null}
      </nav>
    </header>
  );
}

function SignedInMenu({ user, onSignOut }: { user: AppUser; onSignOut: () => void }) {
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();
  const role = user.role || "user";
  return (
    <Popover>
      <PopoverTrigger
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-red-600/30"
        aria-label="Account menu"
      >
        <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-800 to-red-600 text-sm font-bold text-white">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <PopoverTitle>{user.name || user.email}</PopoverTitle>
        <p className="text-xs text-muted-foreground">{user.email}</p>
        <p className="mt-1">
          <span className="inline-flex items-center rounded-full bg-red-700/10 px-2 py-0.5 text-[11px] font-bold capitalize text-red-800 dark:bg-red-400/10 dark:text-red-300">
            {role}
            {user.premium && role === "vendor" ? " · Premium" : ""}
          </span>
        </p>
        <div className="my-2 h-px bg-border" />
        <PopoverLink href="/dashboard" icon={LayoutDashboard} label="My Dashboard" />
        <PopoverLink href="/browse" icon={Pizza} label="Browse Pizzas" />
        <div className="my-2 h-px bg-border" />
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <LogOut className="size-4 text-muted-foreground" />
          Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}

function PopoverLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
    >
      <Icon className="size-4 text-red-700 dark:text-red-400" />
      {label}
    </Link>
  );
}
