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
    <div className="auth-card">
      <p className="auth-eyebrow">GET STARTED</p>
      <h1>Create your account</h1>
      <p className="auth-description">Start learning with your personal study companion.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="signup-name">Name</label>
        <input
          autoComplete="name"
          id="signup-name"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        <label htmlFor="signup-email">Email</label>
        <input
          autoComplete="email"
          id="signup-email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label htmlFor="signup-password">Password</label>
        <input
          autoComplete="new-password"
          id="signup-password"
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {errorMessage ? (
          <p className="auth-error" role="alert">
            {errorMessage}
          </p>
        ) : null}
        <button className="auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting
            ? profileSyncPending
              ? "Syncing profile..."
              : "Creating account..."
            : profileSyncPending
              ? "Retry profile sync"
              : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link href="/signin">Sign in</Link>
      </p>
    </div>
  );
}
