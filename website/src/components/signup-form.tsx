"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { syncUserWithDjango } from "../actions/account-actions";
import { authClient } from "../lib/auth-client";

export default function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileSyncPending, setProfileSyncPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    let accountCreated = profileSyncPending;

    try {
      if (!accountCreated) {
        const result = await authClient.signUp.email({ name, email, password });
        if (result.error || !result.data?.user) {
          setErrorMessage(result.error?.message ?? "Unable to create your account.");
          return;
        }
        accountCreated = true;
        setProfileSyncPending(true);
      }

      const syncResult = await syncUserWithDjango();
      if (!syncResult.ok) {
        setErrorMessage(
          syncResult.error ??
            "Your account was created, but we couldn't sync your profile. Please try again.",
        );
        return;
      }

      setProfileSyncPending(false);
      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage(
        accountCreated
          ? "Your account was created, but we couldn't sync your profile. Please retry."
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[420px] rounded-[22px] border border-emerald-950/10 bg-white/90 p-[38px] shadow-[0_18px_48px_rgb(37_62_40_/_8%)] backdrop-blur-2xl max-sm:px-[23px] max-sm:py-[29px]">
      <p className="mb-2.5 text-[10px] font-bold tracking-[1.5px] text-accent">GET STARTED</p>
      <h1 className="m-0 text-[27px] font-semibold tracking-[-1px]">Create your account</h1>
      <p className="mb-[27px] mt-2.5 text-sm leading-relaxed text-muted">Start learning with your personal study companion.</p>
      <form className="flex flex-col" onSubmit={handleSubmit}>
        <label className="mb-[7px] text-xs font-semibold text-slate-700" htmlFor="signup-name">Name</label>
        <input
          className="mb-[18px] h-11 w-full rounded-[11px] border border-emerald-950/10 bg-white px-3 text-sm text-foreground outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
          autoComplete="name"
          id="signup-name"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <label className="mb-[7px] text-xs font-semibold text-slate-700" htmlFor="signup-email">Email</label>
        <input
          className="mb-[18px] h-11 w-full rounded-[11px] border border-emerald-950/10 bg-white px-3 text-sm text-foreground outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
          autoComplete="email"
          id="signup-email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label className="mb-[7px] text-xs font-semibold text-slate-700" htmlFor="signup-password">Password</label>
        <input
          className="mb-[18px] h-11 w-full rounded-[11px] border border-emerald-950/10 bg-white px-3 text-sm text-foreground outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
          autoComplete="new-password"
          id="signup-password"
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {errorMessage ? (
          <p className="mb-[15px] text-[13px] leading-relaxed text-red-700" role="alert">
            {errorMessage}
          </p>
        ) : null}
        <button className="mt-1 min-h-[45px] rounded-[11px] bg-gradient-to-br from-[#528562] to-[#37694a] text-sm font-semibold text-white transition hover:from-[#447753] hover:to-[#2d603f] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
          {isSubmitting
            ? profileSyncPending
              ? "Syncing profile..."
              : "Creating account..."
            : profileSyncPending
              ? "Retry profile sync"
              : "Create account"}
        </button>
      </form>
      <p className="mt-[22px] text-center text-[13px] text-muted">
        Already have an account? <Link href="/signin">Sign in</Link>
      </p>
    </div>
  );
}
