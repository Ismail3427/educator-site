"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { libraryNavItems } from "@/lib/nav-items";
import { authClient } from "../lib/auth-client";

const libraryDescriptions: Record<string, string> = {
  "/conversations": "Pick up where you left off.",
  "/guides": "Structured reviews to revisit.",
  "/flashcards": "Cards to test yourself.",
  "/quizzes": "Quick knowledge checks.",
};

export default function HomeActions() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || !session) {
    return null;
  }

  return (
    <section className="mt-14" aria-labelledby="library-heading">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2
            id="library-heading"
            className="text-sm font-medium tracking-[-0.01em] text-foreground"
          >
            Your library
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Everything Educator has helped you keep.
          </p>
        </div>
      </div>

      <nav
        aria-label="Educator library"
        className="grid gap-3 sm:grid-cols-2"
      >
        {libraryNavItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-border transition hover:shadow-sm hover:ring-foreground/20"
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
              aria-hidden="true"
            >
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">
                {label}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {libraryDescriptions[href]}
              </span>
            </span>
            <ArrowUpRightIcon
              className="size-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>
    </section>
  );
}
