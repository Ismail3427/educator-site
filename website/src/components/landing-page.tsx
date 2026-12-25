import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import EducatorMark from "./educator-mark";
import LandingFeatures from "./landing-features";
import LandingHero from "./landing-hero";
import LandingSteps from "./landing-steps";

export default function LandingPage() {
  const year = new Date().getFullYear();

  return (
    <main className="flex flex-1 flex-col">
      <LandingHero />
      <LandingFeatures />
      <LandingSteps />

      <section
        aria-labelledby="cta-heading"
        className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20"
      >
        <div className="rounded-3xl bg-primary px-7 py-12 text-primary-foreground sm:px-12 sm:py-16 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground/65">
              Start tonight
            </p>
            <h2
              id="cta-heading"
              className="mt-3 text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl"
            >
              Your next study session starts with a question.
            </h2>
            <p className="mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-primary-foreground/75">
              Create a free account and ask Educator something you&apos;ve been
              meaning to understand.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Link
              href="/signup"
              className={buttonVariants({
                size: "xl",
                className:
                  "rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90",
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
                className:
                  "rounded-full border-primary-foreground/25 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
              })}
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2.5">
            <EducatorMark className="size-6 rounded-lg text-xs" />
            <span className="text-sm font-medium text-foreground">
              Educator
            </span>
            <span className="text-sm text-muted-foreground">
              — a calmer way to study.
            </span>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            © {year} Educator
          </p>
        </div>
      </footer>
    </main>
  );
}
