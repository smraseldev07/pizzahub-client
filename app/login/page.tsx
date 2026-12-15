"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Pizza } from "lucide-react";
import { authClient, describeAuthNetworkError } from "@/lib/auth-client";
import { GoogleButton } from "@/components/google-button";
import { useToast } from "@/components/toaster";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-red-700 focus:ring-3 focus:ring-red-700/20";

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setIsSubmitting(true);
    try {
      // signIn.email returns `{ error }` for HTTP failures (wrong password),
      // but throws "Failed to fetch" when the backend is unreachable.
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL:'/dashboard'
      });
      if (error) {
        setSubmitError(error.message ?? "Could not sign in. Try again.");
        return;
      }
      toast("Welcome back. You are signed in.");
      // router.push("/dashboard");
      window.location.href='/dashboard'
      router.refresh();
    } catch (e) {
      setSubmitError(
        describeAuthNetworkError(e) ??
          (e instanceof Error ? e.message : "Could not sign in. Try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-57px)] items-center justify-center bg-muted px-4 py-12">
      <main className="w-full max-w-md rounded-3xl border border-border bg-card px-7 py-9 shadow-sm sm:px-9">
        <div className="flex justify-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-800 to-red-500 shadow-sm ring-4 ring-red-700/15">
            <Pizza className="size-7 text-white" />
          </div>
        </div>
        <h1 className="mt-4 text-center font-display text-3xl font-extrabold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="mt-2 text-center text-sm text-red-800/80 dark:text-red-300/80">
          Sign in for your next pizza night
        </p>

        <div className="mt-7">
          <GoogleButton onError={setSubmitError} />
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {submitError ? (
            <p role="alert" className="rounded-lg bg-red-700/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">
              {submitError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="group flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-800 to-red-600 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
          >
            {isSubmitting ? "Signing in…" : "Login"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-bold text-red-800 hover:text-red-900 dark:text-red-400">
              Sign up here
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
