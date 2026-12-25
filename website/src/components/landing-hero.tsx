import Link from "next/link";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import LearningPreview from "./learning-preview";

export default function LandingHero() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.03fr_0.97fr] lg:gap-14">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            <SparklesIcon className="size-3.5 text-brand" aria-hidden="true" />
            AI study companion for students
          </p>

          <h1 className="mt-6 text-balance font-serif text-[clamp(2.7rem,6vw,4.4rem)] font-semibold leading-[1.0] tracking-[-0.03em] text-foreground">
            An AI tutor that{" "}
            <span className="marker-swipe inline-block">shows its work.</span>
          </h1>

          <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">
            Stuck on homework or revising for a test? Educator explains tough
            topics step by step — then turns what you&apos;ve learned into study
            guides, flashcards, and practice quizzes you can keep.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className={buttonVariants({
                size: "xl",
                className: "rounded-full",
              })}
            >
              Start studying free
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            </Link>
            <Link
              href="/signin"
              className={buttonVariants({
                variant: "outline",
                size: "xl",
                className: "rounded-full bg-card",
              })}
            >
              Sign in
            </Link>
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Free forever · Homework help, revision &amp; test prep · No credit
            card
          </p>
        </div>

        <div className="rise-in">
          <LearningPreview />
        </div>
      </div>
    </section>
  );
}
