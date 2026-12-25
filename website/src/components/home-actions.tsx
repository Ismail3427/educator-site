"use client";

import Link from "next/link";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  RectangleStackIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "../lib/auth-client";

export default function HomeActions() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || !session) {
    return null;
  }

  return (
    <nav
      className="mt-3.5 grid grid-cols-4 gap-[11px] max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-[9px]"
      aria-label="Educator tools"
    >
      <Link
        className={buttonVariants({
          variant: "outline",
          className:
            "h-auto min-h-[59px] w-full justify-start gap-2.5 rounded-[15px] border-border bg-card/80 px-3.5 text-left text-[11px] shadow-sm transition hover:-translate-y-0.5 hover:bg-card hover:shadow-md no-underline",
        })}
        href="/conversations"
      >
        <span
          className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-accent/10 text-accent-strong"
          aria-hidden="true"
        >
          <ChatBubbleLeftRightIcon className="size-[19px]" />
        </span>
        <span>View conversations</span>
        <span className="ml-auto text-muted" aria-hidden="true">
          <ArrowUpRightIcon className="size-4" />
        </span>
      </Link>
      <Link
        className={buttonVariants({
          variant: "outline",
          className:
            "h-auto min-h-[59px] w-full justify-start gap-2.5 rounded-[15px] border-border bg-card/80 px-3.5 text-left text-[11px] shadow-sm transition hover:-translate-y-0.5 hover:bg-card hover:shadow-md no-underline",
        })}
        href="/guides"
      >
        <span
          className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <BookOpenIcon className="size-[19px]" />
        </span>
        <span>View study guides</span>
        <span className="ml-auto text-muted" aria-hidden="true">
          <ArrowUpRightIcon className="size-4" />
        </span>
      </Link>
      <Link
        className={buttonVariants({
          variant: "outline",
          className:
            "h-auto min-h-[59px] w-full justify-start gap-2.5 rounded-[15px] border-border bg-card/80 px-3.5 text-left text-[11px] shadow-sm transition hover:-translate-y-0.5 hover:bg-card hover:shadow-md no-underline",
        })}
        href="/flashcards"
      >
        <span
          className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-[#f3f0e5] text-[#867342]"
          aria-hidden="true"
        >
          <RectangleStackIcon className="size-[19px]" />
        </span>
        <span>View flashcards</span>
        <span className="ml-auto text-muted" aria-hidden="true">
          <ArrowUpRightIcon className="size-4" />
        </span>
      </Link>
      <Link
        className={buttonVariants({
          variant: "outline",
          className:
            "h-auto min-h-[59px] w-full justify-start gap-2.5 rounded-[15px] border-border bg-card/80 px-3.5 text-left text-[11px] shadow-sm transition hover:-translate-y-0.5 hover:bg-card hover:shadow-md no-underline",
        })}
        href="/quizzes"
      >
        <span
          className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-[#f3edf4] text-[#765982]"
          aria-hidden="true"
        >
          <SparklesIcon className="size-[19px]" />
        </span>
        <span>View mini-quizzes</span>
        <span className="ml-auto text-muted" aria-hidden="true">
          <ArrowUpRightIcon className="size-4" />
        </span>
      </Link>
    </nav>
  );
}
