"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client";

function EducatorMark() {
  return (
    <span className="grid size-9 place-items-center rounded-xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 to-emerald-100 text-accent-strong shadow-inner" aria-hidden="true">
      <svg className="size-full" viewBox="0 0 32 32" fill="none">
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
    <header className="flex min-h-[82px] items-center justify-between border-b border-slate-700/10">
      <Link className="inline-flex items-center gap-[11px] text-[18px] font-semibold tracking-[-0.75px] text-foreground no-underline" href="/" aria-label="Educator home">
        <EducatorMark />
        <span>Educator</span>
      </Link>
      {!isPending && session ? (
        <div className="flex items-center gap-2.5">
          <div className="flex min-h-10 items-center gap-[9px] rounded-full border border-emerald-950/10 bg-white/65 py-1 pr-3 pl-[5px]">
            <span className="grid size-[29px] shrink-0 place-items-center rounded-full bg-emerald-50 text-[11px] font-bold text-accent-strong" aria-hidden="true">
              {(session.user.name || session.user.email).charAt(0).toUpperCase()}
            </span>
            <span className="max-w-[min(36vw,260px)] overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium text-slate-700">
              {session.user.name || session.user.email}
            </span>
          </div>
          <button className="inline-flex min-h-10 items-center justify-center rounded-xl border border-emerald-900/15 bg-white/70 px-[17px] text-xs font-semibold text-slate-700 transition hover:-translate-y-px hover:border-emerald-900/30 hover:bg-white hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" onClick={handleSignOut} type="button">
            Log out
          </button>
          {logoutError ? (
            <span className="max-w-[220px] text-[11px] text-red-700" role="alert">
              {logoutError}
            </span>
          ) : null}
        </div>
      ) : !isPending ? (
        <div className="flex items-center gap-2.5">
          <Link className="inline-flex min-h-10 items-center justify-center rounded-xl border border-emerald-900/15 bg-white/70 px-[17px] text-xs font-semibold text-slate-700 no-underline transition hover:-translate-y-px hover:border-emerald-900/30 hover:bg-white hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" href="/signin">
            Sign in
          </Link>
          <Link className="inline-flex min-h-10 items-center rounded-xl px-3.5 text-xs font-semibold text-accent-strong no-underline transition hover:bg-accent/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" href="/signup">
            Sign up
          </Link>
        </div>
      ) : null}
    </header>
  );
}
