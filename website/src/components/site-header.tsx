"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client";

function EducatorMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path
          d="M16 3.5 19.1 12.9 28.5 16l-9.4 3.1L16 28.5l-3.1-9.4L3.5 16l9.4-3.1L16 3.5Z"
          fill="currentColor"
        />
        <circle cx="25.5" cy="6.5" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    setLogoutError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setLogoutError(error.message ?? "Unable to sign out. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    }
  }

  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Educator home">
        <EducatorMark />
        <span>Educator</span>
      </Link>
      {!isPending && session ? (
        <div className="account-actions">
          <div className="account-chip">
            <span className="account-avatar" aria-hidden="true">
              {(session.user.name || session.user.email).charAt(0).toUpperCase()}
            </span>
            <span className="account-name">
              {session.user.name || session.user.email}
            </span>
          </div>
          <button className="sign-in sign-out" onClick={handleSignOut} type="button">
            Log out
          </button>
          {logoutError ? (
            <span className="auth-error" role="alert">
              {logoutError}
            </span>
          ) : null}
        </div>
      ) : !isPending ? (
        <div className="account-actions">
          <Link className="sign-in" href="/signin">
            Sign in
          </Link>
          <Link className="sign-up-link" href="/signup">
            Sign up
          </Link>
        </div>
      ) : null}
    </header>
  );
}
