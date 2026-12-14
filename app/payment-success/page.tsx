"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type State = "verifying" | "success" | "error";

export default function PaymentSuccessPage() {
  return (
    <React.Suspense fallback={<Shell>Checking your payment…</Shell>}>
      <Inner />
    </React.Suspense>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <p className="text-sm text-muted-foreground">{children}</p>
    </main>
  );
}

function Inner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refetch } = authClient.useSession();
  const [state, setState] = React.useState<State>("verifying");
  const [message, setMessage] = React.useState("");
  const attempted = React.useRef(false);

  const verify = React.useCallback(async () => {
    if (!sessionId) {
      setState("error");
      setMessage("No Stripe session found in this link. If you already paid, open Premium Status in your dashboard.");
      return;
    }
    setState("verifying");
    setMessage("");
    try {
      // The Express backend re-retrieves this session from Stripe and checks
      // it properly. The frontend never marks Premium itself.
      await apiFetch("/api/stripe/verify-payment", { method: "POST", body: { sessionId } });
      await refetch();
      setState("success");
    } catch (e) {
      setState("error");
      setMessage(
        e instanceof ApiError
          ? `${e.message} You can safely retry — verification is idempotent and you will not be charged twice.`
          : "Verification failed. Please retry."
      );
    }
  }, [sessionId, refetch]);

  React.useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    void verify();
  }, [verify]);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      {state === "verifying" ? (
        <>
          <Loader2 className="size-12 animate-spin text-red-700 dark:text-red-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
            Verifying your payment…
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We are confirming the paid Stripe session on the server before
            activating Premium. This usually takes a few seconds.
          </p>
        </>
      ) : state === "success" ? (
        <>
          <CheckCircle2 className="size-14 text-red-700 dark:text-red-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
            Premium activated
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your one-time Vendor Premium payment is verified. You can now add
            products — they will appear after admin approval. No need to log
            out and back in.
          </p>
          <Link
            href="/dashboard/add-product"
            className="mt-6 rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            Add your first product
          </Link>
          <Link href="/dashboard/premium" className="mt-3 text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
            View Premium status
          </Link>
        </>
      ) : (
        <>
          <XCircle className="size-14 text-red-700 dark:text-red-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
            Payment not verified yet
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
          <button
            type="button"
            onClick={() => void verify()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <RefreshCw className="size-4" />
            Retry verification
          </button>
          <Link href="/dashboard/premium" className="mt-3 text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
            Check Premium status
          </Link>
        </>
      )}
    </main>
  );
}
