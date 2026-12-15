"use client";

import React from "react";
import { authClient, describeAuthNetworkError } from "@/lib/auth-client";

export function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const [busy, setBusy] = React.useState(false);

  async function handleGoogle() {
    setBusy(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (error) {
        onError(
          error.message?.includes("not configured") || error.status === 404
            ? "Google sign-in is not configured on the server yet (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)."
            : (error.message ?? "Google sign-in failed. Please try again.")
        );
      }
    } catch (e) {
      onError(
        describeAuthNetworkError(e) ??
          (e instanceof Error ? e.message : "Google sign-in failed. Please try again.")
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogle}
      disabled={busy}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card text-sm font-bold text-foreground transition hover:border-red-700/50 disabled:opacity-50"
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.3v3.1A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.3a12 12 0 0 0 0 11l4.1-3.1z" />
        <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.3 6.5l4.1 3.1C6.3 6.8 8.9 4.7 12 4.7z" />
      </svg>
      {busy ? "Redirecting to Google…" : "Continue with Google"}
    </button>
  );
}
