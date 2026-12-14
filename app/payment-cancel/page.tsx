"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <XCircle className="size-14 text-red-700 dark:text-red-400" />
      <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">
        Payment cancelled
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        No charge was made and Premium was not activated. You can try again
        whenever you are ready — your card is only charged for one completed
        Premium payment.
      </p>
      <Link
        href="/dashboard/premium"
        className="mt-6 rounded-xl bg-gradient-to-r from-red-800 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
      >
        Back to Premium
      </Link>
      <Link href="/dashboard" className="mt-3 text-sm font-bold text-red-700 hover:text-red-800 dark:text-red-400">
        Go to dashboard
      </Link>
    </main>
  );
}
