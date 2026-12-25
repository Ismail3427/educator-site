"use client";

import { CheckIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EducatorMark from "./educator-mark";

const previewCards = [
  {
    question: "What pigment keeps leaves green?",
    answer: "Chlorophyll.",
  },
  {
    question: "Why do other colors appear in autumn?",
    answer:
      "Chlorophyll breaks down, revealing yellows and oranges that were in the leaf all along.",
  },
];

const guideSections = [
  {
    heading: "The trigger",
    body: "Shorter days and cooler nights slow chlorophyll production.",
  },
  {
    heading: "The reveal",
    body: "As green fades, carotenoids — yellows and oranges already in the leaf — show through.",
  },
];

const guideTerms = ["Chlorophyll", "Carotenoids", "Anthocyanins"];

const previewOptions = [
  { label: "It increases", isCorrect: false },
  { label: "It breaks down", isCorrect: true },
  { label: "It turns into sugar", isCorrect: false },
];

export default function LearningPreview() {
  return (
    <section
      className="relative w-full"
      aria-label="A sample Educator study session"
    >
      <div className="rounded-2xl bg-card p-1.5 shadow-[0_28px_70px_-32px_rgb(15_32_64_/_28%)] ring-1 ring-border">
        <div className="overflow-hidden rounded-xl bg-background ring-1 ring-border/80">
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
            <EducatorMark className="h-6" />
            <span className="text-sm font-medium tracking-[-0.01em]">
              A study session
            </span>
            <span
              className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
              aria-hidden="true"
            >
              <span className="size-1.5 rounded-full bg-brand" />
              Ready
            </span>
          </div>

          <div className="border-b border-border px-4 py-4 sm:px-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              You asked
            </p>
            <p className="mt-1.5 text-[15px] font-medium tracking-[-0.01em] text-foreground">
              Why do leaves change color in autumn?
            </p>
          </div>

          <Tabs defaultValue="explanation" className="gap-0 px-4 py-4 sm:px-5">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:grid-cols-4">
              <TabsTrigger
                value="explanation"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Explanation
              </TabsTrigger>
              <TabsTrigger
                value="guide"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Study guide
              </TabsTrigger>
              <TabsTrigger
                value="flashcards"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Flashcards
              </TabsTrigger>
              <TabsTrigger
                value="quiz"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Quiz
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explanation" className="mt-4 min-h-[248px]">
              <p className="text-[13.5px] leading-relaxed text-foreground/90">
                As days get shorter, trees produce less chlorophyll — the
                pigment that keeps leaves green. As it fades, yellows and
                oranges that were in the leaf all along begin to show.
              </p>
              <div className="mt-4 rounded-xl bg-secondary p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  In short
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-secondary-foreground">
                  Shorter days → less chlorophyll → hidden colors show through.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="guide" className="mt-4 min-h-[248px]">
              <article className="rounded-xl bg-card p-4 ring-1 ring-border">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Study guide · Biology
                </p>
                <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                  Why leaves change color in autumn
                </h3>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {guideSections.map((section) => (
                    <div key={section.heading}>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-primary">
                        {section.heading}
                      </dt>
                      <dd className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                        {section.body}
                      </dd>
                    </div>
                  ))}
                </dl>
                <ul
                  className="mt-3.5 flex flex-wrap gap-1.5"
                  aria-label="Key terms"
                >
                  {guideTerms.map((term) => (
                    <li
                      key={term}
                      className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground"
                    >
                      {term}
                    </li>
                  ))}
                </ul>
              </article>
            </TabsContent>

            <TabsContent value="flashcards" className="mt-4 min-h-[248px]">
              <ul className="flex flex-col gap-2.5">
                {previewCards.map((card) => (
                  <li
                    key={card.question}
                    className="rounded-xl bg-card p-3.5 ring-1 ring-border"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      Question
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-foreground">
                      {card.question}
                    </p>
                    <div className="my-2.5 h-px bg-border" aria-hidden="true" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                      Answer
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {card.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="quiz" className="mt-4 min-h-[248px]">
              <p className="text-[13.5px] font-medium text-foreground">
                What happens to chlorophyll as days get shorter?
              </p>
              <ul
                className="mt-3 flex flex-col gap-2"
                aria-label="Sample answers"
              >
                {previewOptions.map((option) => (
                  <li
                    key={option.label}
                    className={
                      option.isCorrect
                        ? "flex items-center gap-2.5 rounded-lg border border-primary/35 bg-accent px-3 py-2.5 text-[13px] font-medium text-accent-foreground"
                        : "flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 text-[13px] text-muted-foreground"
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
                      {option.isCorrect ? (
                        <CheckIcon className="size-3" />
                      ) : null}
                    </span>
                    {option.label}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] text-muted-foreground">
                Correct — chlorophyll breaks down when daylight fades.
              </p>
            </TabsContent>
          </Tabs>

          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-[12px] text-muted-foreground sm:px-5">
            <span>One question, four ways to keep it.</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] sm:inline">
              Saved automatically
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
