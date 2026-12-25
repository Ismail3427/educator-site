import { CheckIcon } from "lucide-react";

const guideSections = [
  {
    heading: "Interphase",
    body: "The cell grows and copies its DNA.",
  },
  {
    heading: "Mitosis",
    body: "The nucleus divides into two identical sets.",
  },
  {
    heading: "Cytokinesis",
    body: "The cytoplasm splits into two new cells.",
  },
  {
    heading: "Checkpoints",
    body: "G1, S, and G2 checkpoints pause the cycle until each step is complete.",
  },
];

const guideTerms = ["Interphase", "Mitosis", "Cytokinesis", "Chromatid"];

const quizOptions = [
  { label: "G1 phase", isCorrect: false },
  { label: "S phase", isCorrect: true },
  { label: "M phase", isCorrect: false },
];

export default function LandingStudyKit() {
  return (
    <section
      id="study-tools"
      aria-labelledby="study-kit-heading"
      className="border-y border-border bg-card"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
            Study tools
          </p>
          <h2
            id="study-kit-heading"
            className="mt-3 text-balance font-serif text-[clamp(2rem,4.4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground"
          >
            One answer becomes a{" "}
            <span className="marker-swipe inline-block">study kit.</span>
          </h2>
          <p className="mt-4 max-w-xl text-pretty text-[15.5px] leading-relaxed text-muted-foreground">
            Every explanation can be saved as a study guide, a flashcard deck,
            or a practice quiz — kept in your library for the week before the
            test.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col rounded-2xl bg-background p-6 shadow-[0_20px_50px_-34px_rgb(27_47_82_/_35%)] ring-1 ring-border sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
                Study guide
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
                Biology · Unit 4
              </span>
            </div>
            <h3 className="mt-3 font-serif text-[26px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
              The cell cycle
            </h3>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              Made from your conversation · 3 min read
            </p>

            <dl className="mt-6 flex flex-col gap-4">
              {guideSections.map((section, index) => (
                <div
                  key={section.heading}
                  className="border-t border-dashed border-border pt-4"
                >
                  <dt className="flex items-baseline gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground">
                    <span className="font-serif text-[15px] font-semibold tracking-normal text-brand">
                      {index + 1}.
                    </span>
                    {section.heading}
                  </dt>
                  <dd className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                    {section.body}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-auto pt-5">
              <ul className="flex flex-wrap gap-1.5" aria-label="Key terms">
                {guideTerms.map((term) => (
                  <li
                    key={term}
                    className="rounded-full bg-accent px-2.5 py-1 text-[11.5px] font-medium text-accent-foreground"
                  >
                    {term}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-accent/70 px-3.5 py-3 text-[13px] leading-relaxed text-accent-foreground">
                <span className="font-semibold">Exam tip:</span> remember the
                order — G1 → S → G2 → M.
              </p>
            </div>
          </article>

          <div className="flex flex-col gap-6">
            <div className="relative flex-1 pt-2">
              <div
                className="absolute inset-x-3 top-0 bottom-2 rounded-2xl bg-background/70 ring-1 ring-border"
                aria-hidden="true"
              />
              <div
                className="absolute inset-x-1.5 top-1 bottom-1 rounded-2xl bg-background ring-1 ring-border"
                aria-hidden="true"
              />
              <article className="relative flex h-full flex-col rounded-2xl bg-background p-6 shadow-[0_20px_50px_-34px_rgb(27_47_82_/_35%)] ring-1 ring-border">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
                    Flashcard
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    3 of 8
                  </span>
                </div>
                <p className="mt-4 font-serif text-[20px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  What happens during mitosis?
                </p>
                <div
                  className="my-4 border-t border-dashed border-border"
                  aria-hidden="true"
                />
                <p className="text-[14px] leading-relaxed text-muted-foreground">
                  The nucleus divides and pulls apart the copied chromosomes,
                  giving each new cell a full set.
                </p>
                <p className="mt-auto pt-4 text-[11.5px] font-medium text-muted-foreground">
                  Self-test · flip anytime
                </p>
              </article>
            </div>

            <article className="rounded-2xl bg-background p-6 shadow-[0_20px_50px_-34px_rgb(27_47_82_/_35%)] ring-1 ring-border">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
                  Mini-quiz
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  Question 2 of 5
                </span>
              </div>
              <p className="mt-4 text-[15px] font-medium leading-snug text-foreground">
                Which phase copies the cell&apos;s DNA?
              </p>
              <ul className="mt-4 flex flex-col gap-2" aria-label="Sample quiz answers">
                {quizOptions.map((option) => (
                  <li
                    key={option.label}
                    className={
                      option.isCorrect
                        ? "flex items-center gap-2.5 rounded-lg border border-brand/30 bg-accent px-3 py-2.5 text-[13.5px] font-medium text-accent-foreground"
                        : "flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-[13.5px] text-muted-foreground"
                    }
                  >
                    <span
                      className={
                        option.isCorrect
                          ? "grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"
                          : "size-4 rounded-full border border-border"
                      }
                      aria-hidden="true"
                    >
                      {option.isCorrect ? <CheckIcon className="size-3" /> : null}
                    </span>
                    {option.label}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-dashed border-border pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Correct.</span>{" "}
                DNA is copied during S phase — the synthesis part of interphase.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
