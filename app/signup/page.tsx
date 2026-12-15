"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  Check,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShoppingBag,
  Pizza,
  Trash2,
  User,
} from "lucide-react";
import { authClient, describeAuthNetworkError } from "@/lib/auth-client";
import { apiFetch, ApiError } from "@/lib/api";
import { GoogleButton } from "@/components/google-button";
import { useToast } from "@/components/toaster";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-red-700 focus:ring-3 focus:ring-red-700/20";

const MIN_PASSWORD_LENGTH = 8;
const MAX_IMAGE_MB = 5;

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<"user" | "vendor">("user");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState("");

  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string>("");
  const [uploadState, setUploadState] = React.useState<"idle" | "uploading" | "error">("idle");

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setSubmitError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setSubmitError("Profile image must be a JPG, PNG, WebP or GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setSubmitError(`Profile image must be ${MAX_IMAGE_MB} MB or smaller.`);
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setUploadState("idle");
  }

  function removeImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview("");
    setUploadState("idle");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadProfileImage(): Promise<string | undefined> {
    if (!imageFile) return undefined;
    setUploadState("uploading");
    const form = new FormData();
    form.append("image", imageFile);
    try {
      const data = await apiFetch<{ url: string }>("/api/upload/profile-image", {
        auth: false,
        formData: form,
      });
      setUploadState("idle");
      return data.url;
    } catch (e) {
      setUploadState("error");
      throw e instanceof ApiError ? e : new Error("Image upload failed.");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    if (!/[A-Z]/.test(password)) return setSubmitError("Password needs at least one uppercase letter.");
    if (!/[a-z]/.test(password)) return setSubmitError("Password needs at least one lowercase letter.");
    if (password.length < MIN_PASSWORD_LENGTH)
      return setSubmitError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);

    setIsSubmitting(true);
    try {
      const imageUrl = await uploadProfileImage();
      // role is sanitized server-side: only "user"/"vendor" survive,
      // "admin" can never be registered from here. premium is forced false.
      const { error } = await (authClient.signUp.email as unknown as (input: Record<string, unknown>) => Promise<{ error: { message?: string } | null }>)({
        email: email.trim(),
        password,
        name: name.trim(),
        image: imageUrl,
        role,
      });
      if (error) {
        setSubmitError(error.message ?? "Could not create the account. Try again.");
        return;
      }
      toast("Account created. Welcome to the marketplace.");
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setSubmitError(
        describeAuthNetworkError(e) ??
          (e instanceof Error ? e.message : "Something went wrong. Try again.")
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
          Create Account
        </h1>
        <p className="mt-2 text-center text-sm text-red-800/80 dark:text-red-300/80">
          Buy as a customer, or sell your pizza as a vendor
        </p>

        <div className="mt-7">
          <GoogleButton onError={setSubmitError} />
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Google sign-up creates a customer account.
          </p>
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or with email
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Role choice — admin is never an option */}
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            <RoleOption
              checked={role === "user"}
              onClick={() => setRole("user")}
              icon={<ShoppingBag className="size-5" />}
              title="Customer"
              text="Order hot pizza, fast"
            />
            <RoleOption
              checked={role === "vendor"}
              onClick={() => setRole("vendor")}
              icon={<Crown className="size-5" />}
              title="Vendor"
              text="Sell dishes (Premium later)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input id="name" required placeholder="Tanvir Ahmed" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-foreground">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input id="email" type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
          </div>

          {/* Profile image (optional) — uploaded via the Express server to ImgBB */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Profile Photo <span className="font-normal text-muted-foreground">(optional)</span></span>
            <input ref={fileRef} id="profileImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImageChange} className="sr-only" />
            {imagePreview ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="Profile preview" className="size-14 rounded-full object-cover ring-2 ring-red-700/20" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{imageFile?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {uploadState === "uploading" ? "Uploading…" : "Will upload when you create your account"}
                  </p>
                </div>
                <button type="button" onClick={() => fileRef.current?.click()} className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:border-red-700">
                  Change
                </button>
                <button type="button" onClick={removeImage} aria-label="Remove image" className="rounded-lg border border-border bg-card p-2 text-red-700 hover:border-red-700 dark:text-red-400">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-4 text-sm font-medium text-muted-foreground transition hover:border-red-700 hover:text-red-800 dark:hover:text-red-300"
              >
                <Camera className="size-4" />
                Upload a photo (max {MAX_IMAGE_MB} MB)
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">Password</label>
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
            <ul className="mt-1 flex flex-col gap-1">
              <PasswordRule text="At least one uppercase letter (A-Z)" valid={/[A-Z]/.test(password)} />
              <PasswordRule text="At least one lowercase letter (a-z)" valid={/[a-z]/.test(password)} />
              <PasswordRule text={`Minimum ${MIN_PASSWORD_LENGTH} characters length`} valid={password.length >= MIN_PASSWORD_LENGTH} />
            </ul>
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
            {isSubmitting ? (uploadState === "uploading" ? "Uploading photo…" : "Creating account…") : "Register"}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-red-800 hover:text-red-900 dark:text-red-400">
              Login here
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}

function RoleOption({
  checked,
  onClick,
  icon,
  title,
  text,
}: {
  checked: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition ${
        checked
          ? "border-red-700 bg-red-700/5 ring-2 ring-red-700/20 dark:border-red-400"
          : "border-border bg-card hover:border-red-700/40"
      }`}
    >
      <span className={checked ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}>{icon}</span>
      <span className="font-display text-base font-bold text-foreground">{title}</span>
      <span className="text-xs text-muted-foreground">{text}</span>
    </button>
  );
}

function PasswordRule({ text, valid }: { text: string; valid: boolean }) {
  return (
    <li className="flex items-center gap-1.5 text-xs">
      <Check className={`size-3.5 ${valid ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}`} />
      <span className={valid ? "text-red-900 dark:text-red-200" : "text-muted-foreground"}>{text}</span>
    </li>
  );
}
