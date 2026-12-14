import { authClient, API_URL } from "@/lib/auth-client";

export { API_URL };

export type Role = "user" | "vendor" | "admin";

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  role: Role;
  premium: boolean;
  premiumActivatedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Product {
  id: string;
  _id: string;
  name: string;
  description: string;
  price: number;
  category: "Pizza" | "Sides";
  image: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  vendorImage?: string | null;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  _id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  vendorId: string;
  vendorName?: string;
  productId: string;
  productName: string;
  productImage: string | null;
  price: number;
  quantity: number;
  totalAmount: number;
  status: "pending" | "accepted" | "cancelled" | "completed";
  createdAt: string;
}

export interface Payment {
  id: string;
  _id: string;
  userId: string;
  userEmail: string;
  vendorName?: string;
  premiumActive?: boolean;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId: string | null;
  priceId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  verifiedAt?: string | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  premium: boolean;
  createdAt: string | null;
  productCount?: number;
  orderCount?: number;
  incomingOrderCount?: number;
}

export interface Paged {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Get a Better Auth JWT for the Express API. Returns null when signed out. */
export async function getAccessToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) return null;
    return data.token;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    auth?: boolean;
    formData?: FormData;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.auth !== false) {
    const token = await getAccessToken();
    if (!token) throw new ApiError("Please log in again.", 401);
    headers.Authorization = `Bearer ${token}`;
  }
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  const res = await fetch(`${API_URL}${path}`, {
    method: options.method || (body ? "POST" : "GET"),
    headers,
    body,
    credentials: "include",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      (data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : undefined) || `Request failed (${res.status}).`,
      res.status
    );
  }
  return data as T;
}

export function formatPrice(value: number, currency = "BDT") {
  return `${currency} ${value.toLocaleString(undefined, {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
