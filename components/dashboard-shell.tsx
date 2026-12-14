"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Boxes,
  Check,
  ClipboardCheck,
  CreditCard,
  Crown,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Pizza,
  Store,
  Trash2,
  Upload,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { authClient, type AppUser } from "@/lib/auth-client";
import {
  apiFetch,
  ApiError,
  formatDate,
  formatPrice,
  type AdminUser,
  type Me,
  type Order,
  type Paged,
  type Payment,
  type Product,
  type Role,
} from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/toaster";

export type Section =
  | "overview"
  | "my-orders"
  | "profile"
  | "settings"
  | "my-products"
  | "add-product"
  | "incoming-orders"
  | "premium"
  | "users"
  | "vendors"
  | "customers"
  | "approvals"
  | "all-products"
  | "all-orders"
  | "payments";

const SECTION_ROLES: Record<Section, Role[]> = {
  overview: ["user", "vendor", "admin"],
  "my-orders": ["user"],
  profile: ["user", "vendor"],
  settings: ["admin"],
  "my-products": ["vendor"],
  "add-product": ["vendor"],
  "incoming-orders": ["vendor"],
  premium: ["vendor"],
  users: ["admin"],
  vendors: ["admin"],
  customers: ["admin"],
  approvals: ["admin"],
  "all-products": ["admin"],
  "all-orders": ["admin"],
  payments: ["admin"],
};

interface NavItem {
  href: string;
  section: Section;
  label: string;
  icon: LucideIcon;
}

const USER_NAV: NavItem[] = [
  { href: "/dashboard", section: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/my-orders", section: "my-orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/profile", section: "profile", label: "Profile Settings", icon: Settings },
];

const VENDOR_NAV: NavItem[] = [
  { href: "/dashboard", section: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/my-products", section: "my-products", label: "My Products", icon: Package },
  { href: "/dashboard/add-product", section: "add-product", label: "Add Product", icon: PlusCircle },
  { href: "/dashboard/incoming-orders", section: "incoming-orders", label: "Incoming Orders", icon: Inbox },
  { href: "/dashboard/premium", section: "premium", label: "Premium Status", icon: Crown },
  { href: "/dashboard/profile", section: "profile", label: "Profile Settings", icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard", section: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/users", section: "users", label: "All Users", icon: Users },
  { href: "/dashboard/vendors", section: "vendors", label: "All Vendors", icon: Store },
  { href: "/dashboard/customers", section: "customers", label: "All Customers", icon: User },
  { href: "/dashboard/approvals", section: "approvals", label: "Product Approvals", icon: ShieldCheck },
  { href: "/dashboard/all-products", section: "all-products", label: "All Products", icon: Boxes },
  { href: "/dashboard/all-orders", section: "all-orders", label: "All Orders", icon: ClipboardCheck },
  { href: "/dashboard/payments", section: "payments", label: "Payment Records", icon: CreditCard },
  { href: "/dashboard/settings", section: "settings", label: "Settings", icon: Settings },
];

const TITLES: Record<Section, string> = {
  overview: "Overview",
  "my-orders": "My Orders",
  profile: "Profile Settings",
  settings: "Settings",
  "my-products": "My Products",
  "add-product": "Add Product",
  "incoming-orders": "Incoming Orders",
  premium: "Premium Status",
  users: "All Users",
  vendors: "All Vendors",
  customers: "All Customers",
  approvals: "Product Approvals",
  "all-products": "All Products",
  "all-orders": "All Orders",
  payments: "Payment Records",
};

function navForRole(role: Role): NavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "vendor") return VENDOR_NAV;
  return USER_NAV;
}

export function DashboardShell({ section }: { section: Section }) {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user as AppUser | undefined;
  const [me, setMe] = React.useState<Me | null>(null);
  const [meLoaded, setMeLoaded] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && !sessionUser) {
      router.replace("/login");
    }
  }, [isPending, sessionUser, router]);

  React.useEffect(() => {
    if (!sessionUser) return;
    let cancelled = false;
    (async () => {
      try {
        // /api/me is the source of truth for role + premium (from MongoDB),
        // so premium activation and admin promotion show up immediately.
        const data = await apiFetch<Me>("/api/me");
        if (!cancelled) setMe(data);
      } catch {
        if (!cancelled) setMe(null);
      } finally {
        if (!cancelled) setMeLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionUser?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const role: Role =
    me?.role ?? (sessionUser?.role === "vendor" || sessionUser?.role === "admin" ? sessionUser.role : "user");
  const premium = me?.premium ?? sessionUser?.premium === true;
  const allowed = SECTION_ROLES[section]?.includes(role);

  React.useEffect(() => {
    if (meLoaded && me && !allowed) {
      router.replace("/dashboard");
    }
  }, [meLoaded, me, allowed, router]);

  async function handleSignOut() {
    await authClient.signOut();
    toast("Signed out. See you at the stall soon.");
    router.push("/");
    router.refresh();
  }

  if (isPending || !sessionUser || !meLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-4">
          <div className="size-12 animate-pulse rounded-2xl bg-red-700/30" />
          <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (me && !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <p className="text-sm text-muted-foreground">Taking you to your overview…</p>
      </div>
    );
  }

  const nav = navForRole(role);
  const displayName = me?.name || sessionUser.name || "";
  const displayEmail = me?.email || sessionUser.email || "";
  const displayImage = me?.image || sessionUser.image || null;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-800 to-red-500 text-white">
          <Pizza className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-display truncate text-[15px] font-extrabold leading-tight text-foreground">
            PizzaHub
          </p>
          <p className="text-[11px] capitalize text-muted-foreground">{role} dashboard</p>
        </div>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const active = item.section === section;
          const Icon = item.icon;
          return (
            <Link
              key={item.section}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-red-800 to-red-600 text-white shadow-sm"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <Icon className="size-4.5 shrink-0" />
              {item.label}
              {item.section === "premium" && premium ? (
                <span className="ml-auto rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold">ACTIVE</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar name={displayName} email={displayEmail} image={displayImage} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">{displayName || displayEmail}</p>
            <p className="truncate text-xs text-muted-foreground">{displayEmail}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex rounded-full bg-red-700/10 px-2.5 py-1 text-[11px] font-bold capitalize text-red-800 dark:bg-red-400/10 dark:text-red-300">
            {role}
          </span>
          {role === "vendor" ? (
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                premium
                  ? "bg-red-700 text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {premium ? "Premium" : "Not Premium"}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-foreground transition hover:border-red-700 hover:text-red-800 dark:hover:text-red-300"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-border bg-card lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] border-r border-border bg-card shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-border p-2 text-foreground lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-display truncate text-xl font-extrabold text-foreground sm:text-2xl">
              {TITLES[section]}
            </h1>
            <p className="truncate text-xs capitalize text-muted-foreground">
              {role === "user" ? "Customer" : role} account
            </p>
          </div>
          <ThemeToggle />
          <Link
            href="/browse"
            className="hidden rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground transition hover:border-red-700 hover:text-red-800 sm:block dark:hover:text-red-300"
          >
            Browse dishes
          </Link>
          <div className="flex items-center gap-2.5">
            <Avatar name={displayName} email={displayEmail} image={displayImage} />
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-40 truncate text-sm font-bold leading-tight text-foreground">
                {displayName || displayEmail}
              </p>
              <p className="max-w-40 truncate text-xs leading-tight text-muted-foreground">{displayEmail}</p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {section === "overview" && role === "user" && <UserOverview />}
          {section === "overview" && role === "vendor" && <VendorOverview />}
          {section === "overview" && role === "admin" && <AdminOverview />}
          {section === "my-orders" && <MyOrders />}
          {section === "profile" && <ProfileSettings key={me?.id ?? "pending"} me={me} onUpdated={setMe} />}
          {section === "settings" && <ProfileSettings key={me?.id ?? "pending"} me={me} onUpdated={setMe} admin />}
          {section === "my-products" && <VendorProducts />}
          {section === "add-product" && <AddProduct premium={premium} />}
          {section === "incoming-orders" && <IncomingOrders />}
          {section === "premium" && <PremiumStatus premium={premium} />}
          {section === "users" && <AdminUsers endpoint="/api/admin/users" title="All Users" showRoleFilter />}
          {section === "vendors" && <AdminUsers endpoint="/api/admin/vendors" title="All Vendors" />}
          {section === "customers" && <AdminUsers endpoint="/api/admin/customers" title="All Customers" />}
          {section === "approvals" && <Approvals />}
          {section === "all-products" && <AdminProducts />}
          {section === "all-orders" && <AdminOrders />}
          {section === "payments" && <AdminPayments />}
        </main>
      </div>
    </div>
  );
}

function Avatar({ name, email, image }: { name: string; email: string; image: string | null }) {
  const initial = (name || email).trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-800 to-red-600 font-display text-sm font-extrabold text-white">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------
const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-red-700 focus:ring-3 focus:ring-red-700/20";

function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-extrabold text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function LoadingRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}

function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-700/30 bg-red-700/5 p-5 text-sm text-red-800 dark:text-red-300" role="alert">
      {message}
      {onRetry ? (
        <button type="button" onClick={onRetry} className="ml-3 font-bold underline underline-offset-2">
          Retry
        </button>
      ) : null}
    </div>
  );
}

function EmptyBox({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <p className="font-display text-lg font-bold text-foreground">{title}</p>
      {text ? <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{text}</p> : null}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-600/10 text-amber-800 dark:text-amber-300",
    approved: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
    accepted: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
    completed: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
    rejected: "bg-red-700/10 text-red-800 dark:text-red-300",
    cancelled: "bg-red-700/10 text-red-800 dark:text-red-300",
    paid: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${styles[status] ?? "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}

function useFetch<T>(path: string) {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<T>(path);
      setData(result);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load this data.");
    } finally {
      setLoading(false);
    }
  }, [path]);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetching on mount/path change
    void load();
  }, [load]);
  return { data, loading, error, reload: load, setData };
}

// ---------------------------------------------------------------------------
// Overviews
// ---------------------------------------------------------------------------
interface OrderStats {
  total: number;
  pending: number;
  accepted: number;
  cancelled: number;
  completed: number;
}

function UserOverview() {
  const { data, loading, error, reload } = useFetch<{ stats: OrderStats; recentOrders: Order[] }>(
    "/api/dashboard/user"
  );
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const s = data?.stats;
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={s?.total ?? 0} />
        <StatCard label="Pending" value={s?.pending ?? 0} hint="Waiting for the vendor" />
        <StatCard label="Accepted" value={s?.accepted ?? 0} hint="Confirmed by vendor" />
        <StatCard label="Cancelled" value={s?.cancelled ?? 0} />
      </div>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-foreground">Recent orders</h2>
          <Link href="/dashboard/my-orders" className="text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
            View all
          </Link>
        </div>
        {data?.recentOrders?.length ? (
          <div className="space-y-3">
            {data.recentOrders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </div>
        ) : (
          <EmptyBox title="No orders yet" text="When you order a pizza, it shows up here." />
        )}
      </section>
    </div>
  );
}

function VendorOverview() {
  const { data, loading, error, reload } = useFetch<{
    premium: boolean;
    products: { total: number; approved: number; pending: number; rejected: number };
    orders: OrderStats;
  }>("/api/dashboard/vendor");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <div className="space-y-8">
      {!data?.premium ? (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-red-700/30 bg-gradient-to-r from-red-800 to-red-600 p-5 text-white shadow-sm">
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-extrabold">Unlock product creation with Premium</p>
            <p className="text-sm text-red-50/85">One-time payment. Until then, adding products is blocked.</p>
          </div>
          <Link href="/dashboard/premium" className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-red-900">
            Get Premium
          </Link>
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total products" value={data?.products.total ?? 0} />
        <StatCard label="Approved" value={data?.products.approved ?? 0} hint="Visible on the marketplace" />
        <StatCard label="Pending approval" value={data?.products.pending ?? 0} />
        <StatCard label="Incoming orders" value={data?.orders.total ?? 0} />
        <StatCard label="Pending orders" value={data?.orders.pending ?? 0} />
        <StatCard label="Accepted orders" value={data?.orders.accepted ?? 0} />
        <StatCard label="Completed" value={data?.orders.completed ?? 0} />
        <StatCard label="Cancelled" value={data?.orders.cancelled ?? 0} />
      </div>
    </div>
  );
}

function AdminOverview() {
  const { data, loading, error, reload } = useFetch<{
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalPremiumVendors: number;
    totalProducts: number;
    pendingApprovals: number;
    orders: OrderStats;
  }>("/api/admin/stats");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Registered users" value={data?.totalUsers ?? 0} />
      <StatCard label="Vendors" value={data?.totalVendors ?? 0} hint={`${data?.totalPremiumVendors ?? 0} Premium`} />
      <StatCard label="Customers" value={data?.totalCustomers ?? 0} />
      <StatCard label="Premium vendors" value={data?.totalPremiumVendors ?? 0} />
      <StatCard label="Total products" value={data?.totalProducts ?? 0} />
      <StatCard label="Pending approvals" value={data?.pendingApprovals ?? 0} hint="Waiting for review" />
      <StatCard label="Total orders" value={data?.orders.total ?? 0} />
      <StatCard label="Pending orders" value={data?.orders.pending ?? 0} hint={`${data?.orders.completed ?? 0} completed`} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
function OrderRow({
  order,
  showVendor = true,
  action,
}: {
  order: Order;
  showVendor?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
      {order.productImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={order.productImage} alt="" className="size-16 rounded-xl object-cover" />
      ) : (
        <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-display font-bold text-foreground">{order.productName}</p>
        <p className="text-xs text-muted-foreground">
          {showVendor ? `Vendor: ${order.vendorName || "—"} · ` : `Customer: ${order.customerName || order.customerEmail || "—"} · `}
          Qty {order.quantity} · {formatDate(order.createdAt)}
        </p>
        <p className="mt-1 text-sm font-bold text-red-800 dark:text-red-300">{formatPrice(order.totalAmount)}</p>
      </div>
      <StatusBadge status={order.status} />
      {action}
    </article>
  );
}

function MyOrders() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch<Order[]>("/api/orders/my");
  const [busyId, setBusyId] = React.useState("");

  async function cancel(order: Order) {
    setBusyId(order.id);
    try {
      await apiFetch(`/api/orders/${order.id}/cancel`, { method: "PATCH", body: {} });
      toast("Order cancelled.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not cancel this order.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.length)
    return <EmptyBox title="No orders yet" text="Browse Pizzas and place your first order — it will appear here." />;

  return (
    <div className="space-y-3">
      {data.map((o) => (
        <OrderRow
          key={o.id}
          order={o}
          action={
            o.status === "pending" || o.status === "accepted" ? (
              <button
                type="button"
                disabled={busyId === o.id}
                onClick={() => cancel(o)}
                className="rounded-lg border border-red-700/40 px-3.5 py-2 text-xs font-bold text-red-800 transition hover:bg-red-700 hover:text-white disabled:opacity-50 dark:text-red-300"
              >
                {busyId === o.id ? "Cancelling…" : "Cancel order"}
              </button>
            ) : null
          }
        />
      ))}
    </div>
  );
}

function IncomingOrders() {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = React.useState("all");
  const path = statusFilter === "all" ? "/api/vendor/orders" : `/api/vendor/orders?status=${statusFilter}`;
  const { data, loading, error, reload } = useFetch<Order[]>(path);
  const [busyId, setBusyId] = React.useState("");

  async function changeStatus(order: Order, status: string) {
    setBusyId(order.id);
    try {
      await apiFetch(`/api/vendor/orders/${order.id}/status`, { method: "PATCH", body: { status } });
      toast(status === "accepted" ? "Order accepted." : status === "completed" ? "Order marked completed." : "Order cancelled.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not update this order.", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", "pending", "accepted", "completed", "cancelled"].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${
              statusFilter === s
                ? "bg-gradient-to-r from-red-800 to-red-600 text-white"
                : "border border-border bg-card text-foreground hover:border-red-700/40"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      {loading ? (
        <LoadingRows rows={4} />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyBox title="No incoming orders" text="Orders customers place for your dishes will appear here." />
      ) : (
        <div className="space-y-3">
          {data.map((o) => (
            <OrderRow
              key={o.id}
              order={o}
              showVendor={false}
              action={
                <span className="flex flex-wrap gap-2">
                  {o.status === "pending" ? (
                    <>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => changeStatus(o, "accepted")}
                        className="rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => changeStatus(o, "cancelled")}
                        className="rounded-lg border border-red-700/40 px-3.5 py-2 text-xs font-bold text-red-800 disabled:opacity-50 dark:text-red-300"
                      >
                        Cancel
                      </button>
                    </>
                  ) : null}
                  {o.status === "accepted" ? (
                    <>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => changeStatus(o, "completed")}
                        className="rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
                      >
                        Mark completed
                      </button>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => changeStatus(o, "cancelled")}
                        className="rounded-lg border border-red-700/40 px-3.5 py-2 text-xs font-bold text-red-800 disabled:opacity-50 dark:text-red-300"
                      >
                        Cancel
                      </button>
                    </>
                  ) : null}
                </span>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Vendor products
// ---------------------------------------------------------------------------
function VendorProducts() {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch<Product[]>("/api/vendor/products");
  const [editing, setEditing] = React.useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/products/${editing.id}`, {
        method: "PATCH",
        body: {
          name: editing.name,
          description: editing.description,
          price: editing.price,
          category: editing.category,
          image: editing.image,
        },
      });
      toast("Product saved. It goes back to pending if details changed.");
      setEditing(null);
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not save this product.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function doDelete(id: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      toast("Product deleted.");
      setConfirmDeleteId("");
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not delete this product.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.length)
    return (
      <EmptyBox title="No products yet" text="Add your first pizza — admin will review it before it goes live." />
    );

  return (
    <div className="space-y-4">
      {data.map((p) => (
        <article key={p.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          {editing?.id === p.id ? (
            <form onSubmit={saveEdit} className="grid gap-3 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
                Name
                <input className={inputClass} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
                Price (BDT)
                <input className={inputClass} type="number" min="0.01" step="0.01" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} required />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-foreground md:col-span-2">
                Description
                <textarea className={`${inputClass} h-auto py-2.5`} rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
                Category
                <select className={inputClass} value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as Product["category"] })}>
                  <option>Pizza</option>
                  <option>Sides</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
                Image URL
                <input className={inputClass} type="url" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} required />
              </label>
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" disabled={busy} className="rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                  {busy ? "Saving…" : "Save changes"}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-border px-5 py-2.5 text-sm font-bold text-foreground">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="size-16 rounded-xl object-cover" />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-foreground">
                  {p.name} <span className="ml-1 text-sm font-medium text-muted-foreground">· {p.category}</span>
                </p>
                <p className="line-clamp-1 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-1 text-sm font-bold text-red-800 dark:text-red-300">{formatPrice(p.price)}</p>
              </div>
              <StatusBadge status={p.status} />
              <span className="flex gap-2">
                <button type="button" onClick={() => setEditing(p)} className="rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground hover:border-red-700">
                  Edit
                </button>
                {confirmDeleteId === p.id ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => doDelete(p.id)} className="rounded-lg bg-red-700 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
                      Confirm delete
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId("")} className="rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground">
                      Keep
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmDeleteId(p.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-700/40 px-3.5 py-2 text-xs font-bold text-red-800 dark:text-red-300">
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                )}
              </span>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function AddProduct({ premium }: { premium: boolean }) {
  const toast = useToast();
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [category, setCategory] = React.useState<"Pizza" | "Sides">("Pizza");
  const [imageUrl, setImageUrl] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) {
      setFormError("Image must be JPG, PNG, WebP or GIF.");
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setFormError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      let image = imageUrl.trim();
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const uploaded = await apiFetch<{ url: string }>("/api/upload/product-image", { formData: form });
        image = uploaded.url;
      }
      await apiFetch("/api/products", {
        method: "POST",
        body: { name: name.trim(), description: description.trim(), price: Number(price), category, image },
      });
      toast("Product submitted. Admin will review it before it appears publicly.");
      router.push("/dashboard/my-products");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not add this product.");
    } finally {
      setBusy(false);
    }
  }

  if (!premium) {
    return (
      <div className="rounded-3xl border border-red-700/30 bg-gradient-to-br from-red-800 to-red-600 p-8 text-white shadow-sm sm:p-10">
        <Crown className="size-10" />
        <h2 className="mt-4 font-display text-2xl font-extrabold">Vendor Premium required</h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-red-50/90">
          Adding products is a Premium feature. Activate it once with a
          one-time Stripe payment — no subscription, ever — and you can list
          unlimited dishes.
        </p>
        <Link href="/dashboard/premium" className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-bold text-red-900">
          See Premium options
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8" noValidate={false}>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
        Product name
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Spicy Pepperoni Pizza" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
        Description
        <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What makes it yours? Spice level, extras, serving size…" className={`${inputClass} h-auto py-2.5`} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Price (BDT)
          <input required type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="60" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value as "Pizza" | "Sides")} className={inputClass}>
            <option>Pizza</option>
            <option>Sides</option>
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">Product image</span>
        {preview ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Product preview" className="size-16 rounded-lg object-cover" />
            <p className="min-w-0 flex-1 truncate text-sm text-foreground">{file?.name}</p>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPreview("");
              }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground"
            >
              Remove
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-sm font-medium text-muted-foreground transition hover:border-red-700 hover:text-red-800 dark:hover:text-red-300">
            <Upload className="size-4" />
            Upload a photo (it is hosted via ImgBB)
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} className="sr-only" />
          </label>
        )}
        <p className="text-center text-xs text-muted-foreground">or paste an image URL below</p>
        <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/pizza.jpg" className={inputClass} />
      </div>

      {formError ? (
        <p role="alert" className="rounded-lg bg-red-700/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
      >
        {busy ? "Submitting for approval…" : "Submit for admin approval"}
      </button>
      <p className="text-xs text-muted-foreground">
        New products start as <strong>pending</strong>. They only appear on Browse Pizzas after admin approval.
      </p>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Premium
// ---------------------------------------------------------------------------
function PremiumStatus({ premium }: { premium: boolean }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch<{ premium: boolean; payments: Payment[] }>(
    "/api/stripe/payment-status"
  );
  const [busy, setBusy] = React.useState(false);
  const isPremium = data?.premium ?? premium;

  async function upgrade() {
    setBusy(true);
    try {
      const { url } = await apiFetch<{ url: string }>("/api/stripe/create-checkout-session", {
        method: "POST",
        body: {},
      });
      window.location.href = url;
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not start checkout.", "error");
      setBusy(false);
    }
  }

  if (loading) return <LoadingRows rows={3} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div
        className={`rounded-3xl p-7 shadow-sm sm:p-9 ${
          isPremium
            ? "border border-emerald-700/30 bg-emerald-700/5"
            : "border border-red-700/30 bg-gradient-to-br from-red-800 to-red-600 text-white"
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <span className={`flex size-12 items-center justify-center rounded-2xl ${isPremium ? "bg-emerald-700 text-white" : "bg-white/20 text-white"}`}>
            <Crown className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`font-display text-xl font-extrabold ${isPremium ? "text-foreground" : "text-white"}`}>
              {isPremium ? "Vendor Premium is active" : "Vendor Premium is not active"}
            </p>
            <p className={`text-sm ${isPremium ? "text-muted-foreground" : "text-red-50/85"}`}>
              {isPremium
                ? "Lifetime access — you can add unlimited products. No further payments needed."
                : "One-time payment via Stripe. Product creation unlocks immediately after verified payment. No subscription."}
            </p>
          </div>
          {!isPremium ? (
            <button
              type="button"
              onClick={upgrade}
              disabled={busy}
              className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-red-900 shadow-sm transition hover:bg-red-50 disabled:opacity-60"
            >
              {busy ? "Opening Stripe…" : "Pay once with Stripe"}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-bold text-white">
              <Check className="size-3.5" /> Active
            </span>
          )}
        </div>
        {!isPremium ? (
          <p className="mt-4 text-xs text-red-50/75">
            Stripe Checkout opens with your account email pre-filled. After paying you return here and the
            server verifies the payment with Stripe before activating Premium.
          </p>
        ) : null}
      </div>

      <section>
        <h2 className="mb-4 font-display text-xl font-extrabold text-foreground">Payment history</h2>
        {!data?.payments?.length ? (
          <EmptyBox title="No Premium payments yet" text="Your verified one-time Premium payment will be listed here." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Amount</th>
                  <th className="px-4 py-3 font-bold">Stripe session</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.createdAt)}</td>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">
                      {p.amount} {p.currency.toUpperCase()}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{p.stripeCheckoutSessionId}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------
function ProfileSettings({
  me,
  onUpdated,
  admin = false,
}: {
  me: Me | null;
  onUpdated?: (me: Me) => void;
  admin?: boolean;
}) {
  const toast = useToast();
  const [name, setName] = React.useState(me?.name ?? "");
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState(me?.image ?? "");
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");


  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      let image: string | undefined;
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const uploaded = await apiFetch<{ url: string }>("/api/upload/profile-image", {
          auth: false,
          formData: form,
        });
        image = uploaded.url;
      }
      const updated = await apiFetch<Me>("/api/me/profile", {
        method: "PATCH",
        body: { name: name.trim(), ...(image !== undefined ? { image } : {}) },
      });
      onUpdated?.(updated);
      setFile(null);
      toast("Profile saved.");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
        <div className="mx-auto flex size-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-red-800 to-red-600 font-display text-3xl font-extrabold text-white">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            (name || me?.email || "?").trim().charAt(0).toUpperCase()
          )}
        </div>
        <p className="mt-4 font-display text-lg font-extrabold text-foreground">{me?.name || "—"}</p>
        <p className="text-sm text-muted-foreground">{me?.email || "—"}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-red-700/10 px-3 py-1 text-[11px] font-bold capitalize text-red-800 dark:bg-red-400/10 dark:text-red-300">
            {me?.role ?? "user"}
          </span>
          {me?.role === "vendor" ? (
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${me.premium ? "bg-red-700 text-white" : "bg-muted text-muted-foreground"}`}>
              {me.premium ? "Premium" : "Not Premium"}
            </span>
          ) : null}
        </div>
        <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm font-medium text-muted-foreground transition hover:border-red-700 hover:text-red-800 dark:hover:text-red-300">
          <Upload className="size-4" />
          Change photo
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} className="sr-only" />
        </label>
        {file ? <p className="mt-2 truncate text-xs text-muted-foreground">{file.name} — will upload on save</p> : null}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Full name
          <input value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Email
          <input value={me?.email ?? ""} disabled readOnly className={`${inputClass} opacity-60`} />
        </label>
        <p className="text-xs text-muted-foreground">
          {admin
            ? "Admin settings: your name and photo are editable here. Role changes happen in MongoDB only."
            : "Role and Premium cannot be changed here. Premium activates only after a verified Stripe payment."}
        </p>
        {formError ? (
          <p role="alert" className="rounded-lg bg-red-700/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">
            {formError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Admin sections
// ---------------------------------------------------------------------------
function AdminUsers({
  endpoint,
  title,
  showRoleFilter = false,
}: {
  endpoint: string;
  title: string;
  showRoleFilter?: boolean;
}) {
  const [search, setSearch] = React.useState("");
  const [role, setRole] = React.useState("all");
  const [premium, setPremium] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<{ users: AdminUser[]; total: number; totalPages: number } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const toast = useToast();

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (showRoleFilter && role !== "all") params.set("role", role);
    if (premium !== "all") params.set("premium", premium);
    try {
      const result = await apiFetch<{ users: AdminUser[] } & Paged>(`${endpoint}?${params}`);
      setData(result);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load users.");
      toast("Could not load users.", "error");
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, search, role, premium, showRoleFilter, toast]);

  React.useEffect(() => {
    const t = window.setTimeout(() => void load(), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="mb-5 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name or email…" className={inputClass} aria-label="Search users" />
        {showRoleFilter ? (
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={inputClass} aria-label="Filter by role">
            <option value="all">All roles</option>
            <option value="user">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>
        ) : (
          <div className="hidden sm:block" />
        )}
        <select value={premium} onChange={(e) => { setPremium(e.target.value); setPage(1); }} className={inputClass} aria-label="Filter by premium">
          <option value="all">Premium: all</option>
          <option value="true">Premium only</option>
          <option value="false">Non-Premium</option>
        </select>
      </div>

      {loading ? (
        <LoadingRows rows={5} />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !data?.users.length ? (
        <EmptyBox title={`No ${title.toLowerCase()} found`} text="Try a different search or filter." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">User</th>
                  <th className="px-4 py-3 font-bold">Role</th>
                  <th className="px-4 py-3 font-bold">Premium</th>
                  <th className="px-4 py-3 font-bold">Products</th>
                  <th className="px-4 py-3 font-bold">Orders</th>
                  <th className="px-4 py-3 font-bold">Registered</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} email={u.email} image={u.image} />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-foreground">{u.name || "—"}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">
                      {u.role === "vendor" ? (
                        u.premium ? (
                          <span className="rounded-full bg-red-700 px-2.5 py-1 text-[11px] font-bold text-white">Premium</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{u.productCount ?? 0}</td>
                    <td className="px-4 py-3">{(u.orderCount ?? 0) + (u.incomingOrderCount ?? 0)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
              Previous
            </button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Approvals() {
  const toast = useToast();
  const [tab, setTab] = React.useState<"pending" | "approved" | "rejected">("pending");
  const { data, loading, error, reload } = useFetch<{ products: Product[] } & Paged>(
    `/api/admin/products?status=${tab}&limit=50`
  );
  const [busyId, setBusyId] = React.useState("");

  async function setStatus(p: Product, status: string) {
    setBusyId(p.id);
    try {
      await apiFetch(`/api/admin/products/${p.id}/status`, { method: "PATCH", body: { status } });
      toast(status === "approved" ? "Product approved and now public." : "Product rejected.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not update this product.", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setTab(s)}
            className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${
              tab === s ? "bg-gradient-to-r from-red-800 to-red-600 text-white" : "border border-border bg-card text-foreground hover:border-red-700/40"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      {loading ? (
        <LoadingRows rows={4} />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : !data?.products.length ? (
        <EmptyBox title={`No ${tab} products`} text="Products in this state will appear here." />
      ) : (
        <div className="space-y-3">
          {data.products.map((p) => (
            <article key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="size-16 rounded-xl object-cover" />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-foreground">{p.name}</p>
                <p className="line-clamp-1 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.category} · {formatPrice(p.price)} · Vendor {p.vendorName} ({p.vendorEmail}) · {formatDate(p.createdAt)}
                </p>
              </div>
              <StatusBadge status={p.status} />
              <span className="flex gap-2">
                {p.status !== "approved" ? (
                  <button type="button" disabled={busyId === p.id} onClick={() => setStatus(p, "approved")} className="rounded-lg bg-gradient-to-r from-red-800 to-red-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
                    Approve
                  </button>
                ) : null}
                {p.status !== "rejected" ? (
                  <button type="button" disabled={busyId === p.id} onClick={() => setStatus(p, "rejected")} className="rounded-lg border border-red-700/40 px-3.5 py-2 text-xs font-bold text-red-800 disabled:opacity-50 dark:text-red-300">
                    Reject
                  </button>
                ) : null}
                {p.status !== "pending" ? (
                  <button type="button" disabled={busyId === p.id} onClick={() => setStatus(p, "pending")} className="rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground disabled:opacity-50">
                    Back to pending
                  </button>
                ) : null}
              </span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminProducts() {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<{ products: Product[]; totalPages: number } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    try {
      setData(await apiFetch(`/api/admin/products?${params.toString()}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  React.useEffect(() => {
    const t = window.setTimeout(() => void load(), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search product or vendor…" className={`${inputClass} mb-5`} aria-label="Search products" />
      {loading ? (
        <LoadingRows rows={5} />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !data?.products.length ? (
        <EmptyBox title="No products found" text="Products from all vendors, in any status, will appear here." />
      ) : (
        <>
          <div className="space-y-3">
            {data.products.map((p) => (
              <article key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="size-14 rounded-xl object-cover" />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.vendorName} ({p.vendorEmail}) · {p.category} · {formatPrice(p.price)} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </article>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button>
          </div>
        </>
      )}
    </div>
  );
}

function AdminOrders() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<{ orders: Order[]; totalPages: number } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (status !== "all") params.set("status", status);
    try {
      setData(await apiFetch(`/api/admin/orders?${params.toString()}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  React.useEffect(() => {
    const t = window.setTimeout(() => void load(), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="mb-5 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search product, customer or vendor…" className={inputClass} aria-label="Search orders" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass} aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {loading ? (
        <LoadingRows rows={5} />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !data?.orders.length ? (
        <EmptyBox title="No orders found" text="Marketplace orders will appear here." />
      ) : (
        <>
          <div className="space-y-3">
            {data.orders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button>
          </div>
        </>
      )}
    </div>
  );
}

function AdminPayments() {
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<{ payments: Payment[]; totalPages: number } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    try {
      setData(await apiFetch(`/api/admin/payments?${params.toString()}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load payments.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  React.useEffect(() => {
    const t = window.setTimeout(() => void load(), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div>
      <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search vendor email…" className={`${inputClass} mb-5`} aria-label="Search payments" />
      {loading ? (
        <LoadingRows rows={5} />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : !data?.payments.length ? (
        <EmptyBox title="No Premium payments yet" text="Verified Stripe Premium payments will be listed here." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">Vendor</th>
                  <th className="px-4 py-3 font-bold">Amount</th>
                  <th className="px-4 py-3 font-bold">Stripe session</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-bold text-foreground">{p.vendorName || "—"}</p>
                      <p className="text-xs text-muted-foreground">{p.userEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{p.amount} {p.currency.toUpperCase()}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.stripeCheckoutSessionId}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                      {p.premiumActive ? (
                        <span className="ml-2 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-bold text-white">Premium active</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Previous</button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">Next</button>
          </div>
        </>
      )}
    </div>
  );
}
