import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import EducatorLogo from "./educator-logo";
import LandingFeatures from "./landing-features";
import LandingHero from "./landing-hero";
import LandingSteps from "./landing-steps";
import LandingStudyKit from "./landing-study-kit";
import LandingSubjects from "./landing-subjects";

export default function LandingPage() {
  const year = new Date().getFullYear();

  return (
    <main className="flex flex-1 flex-col">
      <LandingHero />
      <LandingSubjects />
      <LandingFeatures />
      <LandingStudyKit />
      <LandingSteps />

      <section
        aria-labelledby="cta-heading"
        className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="rounded-3xl bg-primary px-7 py-12 text-primary-foreground sm:px-12 sm:py-16 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/65">
              Free forever for students
            </p>
            <h2
              id="cta-heading"
              className="mt-3 text-balance font-serif text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.05] tracking-[-0.025em]"
            >
              Bring your{" "}
              <span className="marker-swipe inline-block">toughest question.</span>
            </h2>
            <p className="mt-4 max-w-lg text-pretty text-[15px] leading-relaxed text-primary-foreground/75">
              Create a free account and ask Educator something you&apos;ve been
              stuck on. Homework help, study guides, flashcards, and practice
              quizzes are yours to keep — there is no paid plan.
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
              Start studying free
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
          <div className="flex items-center gap-3">
            <EducatorLogo className="h-10 w-auto" />
            <span className="text-sm text-muted-foreground">
              The AI study companion for students. Free forever.
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            © {year} Educator
          </p>
        </div>
      </footer>
    </main>
  );
}
