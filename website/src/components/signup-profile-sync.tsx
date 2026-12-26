"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { syncUserWithDjango } from "@/actions/account-actions";
import { Button } from "@/components/ui/button";

export default function SignupProfileSync() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [error, setError] = useState("");
  const [isRetrying, setIsRetrying] = useState(false);

  const syncProfile = useCallback(async () => {
    const result = await syncUserWithDjango();
    if (result.ok) {
      router.replace("/");
      router.refresh();
    }
    return result;
  }, [router]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/signup");
      return;
    }

    let isActive = true;
    syncProfile()
      .then((result) => {
        if (isActive && !result.ok) {
          setError(result.error || "Unable to set up your account.");
        }
      })
      .catch(() => {
        if (isActive) {
          setError("Unable to set up your account. Please retry.");
        }
      });

    return () => {
      isActive = false;
    };
  }, [isLoaded, isSignedIn, router, syncProfile]);

  async function handleRetry() {
    setError("");
    setIsRetrying(true);
    try {
      const result = await syncProfile();
      if (!result.ok) {
        setError(result.error || "Unable to set up your account.");
      }
    } catch {
      setError("Unable to set up your account. Please retry.");
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <section className="w-full rounded-2xl border border-border/70 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
      <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
        Finishing your account setup
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
        {error || "Please wait while we prepare your Educator study space."}
      </p>
      {error ? (
        <Button
          className="mt-5 w-full"
          disabled={isRetrying}
          onClick={handleRetry}
          type="button"
        >
          {isRetrying ? "Retrying…" : "Retry setup"}
        </Button>
      ) : null}
    </section>
  );
}
