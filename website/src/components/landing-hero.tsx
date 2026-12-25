import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import LearningPreview from "./learning-preview";

export default function LandingHero() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pt-24">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="max-w-xl">
          <Badge
            variant="outline"
            className="mb-6 h-auto gap-2 rounded-full border-border bg-card px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
          >
            <span
              className="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            Your personal study companion
          </Badge>

          <h1 className="text-balance text-[clamp(2.6rem,6.2vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
            Turn questions into knowledge that{" "}
            <span className="text-primary">stays.</span>
          </h1>

          <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">
            Educator explains what you&apos;re curious about — clearly — then
            turns it into study guides, flashcards, and quick quizzes you can
            keep.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className={buttonVariants({
                size: "xl",
                className: "rounded-full",
              })}
            >
              Start learning for free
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

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Free forever · No paid plan · No credit card
          </p>
        </div>

        <LearningPreview />
      </div>
    </section>
  );
}
