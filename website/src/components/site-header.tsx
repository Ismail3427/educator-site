"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "../lib/auth-client";
import EducatorMark from "./educator-mark";

export default function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    setLogoutError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setLogoutError(
          error.message ?? "Unable to sign out. Please try again.",
        );
        return;
      }

      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    }
  }

  return (
    <header className="flex min-h-[82px] items-center justify-between border-b border-slate-700/10">
      <Link
        className="inline-flex items-center gap-[11px] text-[18px] font-semibold tracking-[-0.75px] text-foreground no-underline"
        href="/"
        aria-label="Educator home"
      >
        <EducatorMark />
        <span>Educator</span>
      </Link>
      {!isPending && session ? (
        <div className="flex items-center gap-2.5">
          <div className="flex min-h-10 items-center gap-[9px] rounded-full border border-border bg-card/80 py-1 pr-3 pl-[5px]">
            <Avatar className="size-[29px]">
              <AvatarFallback className="bg-accent text-[11px] font-bold text-accent-foreground">
                {(session.user.name || session.user.email).charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="max-w-[min(36vw,260px)] overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium text-slate-700">
              {session.user.name || session.user.email}
            </span>
          </div>
          <Button
            variant="outline"
            className="min-h-10 rounded-xl px-4 text-xs"
            onClick={handleSignOut}
            type="button"
          >
            <ArrowRightStartOnRectangleIcon className="size-4" />
            Log out
          </Button>
          {logoutError ? (
            <span
              className="max-w-[220px] text-[11px] text-red-700"
              role="alert"
            >
              {logoutError}
            </span>
          ) : null}
        </div>
      ) : !isPending ? (
        <div className="flex items-center gap-2.5">
          <Link
            className={buttonVariants({
              variant: "outline",
              className: "h-10 min-h-10 rounded-xl px-4 text-xs no-underline",
            })}
            href="/signin"
          >
            Sign in
          </Link>
          <Link
            className={buttonVariants({
              variant: "ghost",
              className: "h-10 min-h-10 rounded-xl px-3.5 text-xs text-accent-strong no-underline",
            })}
            href="/signup"
          >
            Sign up
          </Link>
        </div>
      ) : null}
    </header>
  );
}
