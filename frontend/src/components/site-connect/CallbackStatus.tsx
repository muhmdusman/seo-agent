"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { getAccount } from "@/lib/account";
import { getGoogleLoginUrl } from "@/lib/api/auth";
import { clearSiteUrl } from "@/lib/storage";
import { Button } from "@/components/ui/button";

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled. Grant access to continue; Search Console access is read-only unless you approve an action.",
  missing_code: "Google didn't return a sign-in code. Please try again.",
  login_failed: "We couldn't finish signing you in with Google. Please try again in a moment.",
};

export function CallbackStatus() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = searchParams.get("status");
  const reason = searchParams.get("reason") ?? "";

  useEffect(() => {
    return () => clearSiteUrl();
  }, []);

  useEffect(() => {
    if (status !== "success") return;
    let cancelled = false;
    // New accounts go through setup; returning users land on the dashboard.
    void getAccount({ redirectOnUnauthorized: false })
      .then(account => {
        if (!cancelled) router.replace(account.onboarding_completed ? "/dashboard" : "/onboarding");
      })
      .catch(() => {
        if (!cancelled) router.replace("/dashboard");
      });
    return () => {
      cancelled = true;
    };
  }, [status, router]);

  if (status === "success") {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-4">
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#ead7c4] border-t-emerald-700" />
        <p className="text-sm text-zinc-600">Signed in. Setting up your workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-200">
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
          <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
        </svg>
      </div>
      <h1 className="text-xl font-semibold text-zinc-900">Sign-in didn&apos;t complete</h1>
      <p className="text-sm leading-relaxed text-zinc-600">
        {ERROR_MESSAGES[reason] ?? "We couldn't connect your Google account. Please try again."}
      </p>
      <div className="mt-2 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button onClick={() => { window.location.href = getGoogleLoginUrl(); }} className="w-full bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto">
          Try again
        </Button>
        <Link href="/" className="w-full sm:w-auto">
          <Button variant="secondary" className="w-full sm:w-auto">Back to home</Button>
        </Link>
      </div>
    </div>
  );
}
