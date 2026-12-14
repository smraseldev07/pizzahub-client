import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Better Auth now runs on the existing Express server (pizzahub-server),
// not on a Next.js API route. NEXT_PUBLIC_API_URL is that server's base URL.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  premium?: boolean;
  [key: string]: unknown;
};
