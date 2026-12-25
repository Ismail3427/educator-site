"use client";

import { BookmarkIcon, CheckIcon } from "lucide-react";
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
      aria-label="A sample AI study session with Educator"
    >
      <div className="rounded-2xl bg-card p-1.5 shadow-[0_30px_70px_-36px_rgb(27_47_82_/_38%)] ring-1 ring-border">
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border/80">
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3 sm:px-5">
            <EducatorMark className="h-6" />
            <span className="text-sm font-medium tracking-[-0.01em]">
              AI study session
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
              Tutor ready
            </span>
          </div>

          <div className="border-b border-border bg-background px-4 py-4 sm:px-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              You asked · Biology homework
            </p>
            <p className="mt-1.5 text-[16px] font-medium leading-snug tracking-[-0.01em] text-foreground">
              Why do leaves change color in autumn?
            </p>
          </div>

          <Tabs defaultValue="explanation" className="gap-0 px-4 py-4 sm:px-5">
            <TabsList className="grid h-auto! w-full grid-cols-2 gap-1 rounded-xl border border-border/70 bg-muted p-1 sm:grid-cols-4">
              <TabsTrigger
                value="explanation"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Explanation
              </TabsTrigger>
              <TabsTrigger value="guide" className="rounded-lg py-1.5 text-[12.5px]">
                Study guide
              </TabsTrigger>
              <TabsTrigger
                value="flashcards"
                className="rounded-lg py-1.5 text-[12.5px]"
              >
                Flashcards
              </TabsTrigger>
              <TabsTrigger value="quiz" className="rounded-lg py-1.5 text-[12.5px]">
                Quiz
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explanation" className="mt-4 min-h-[240px]">
              <div className="ruled-paper">
                <p className="text-[13.5px] leading-7 text-foreground/90">
                  As days get shorter, trees make{" "}
                  <mark className="marker-swipe">less chlorophyll</mark> — the
                  pigment that keeps leaves green. As it fades, yellows and
                  oranges that were in the leaf all along begin to show.
                </p>
              </div>
              <div className="mt-4 rounded-xl bg-accent/70 p-3.5 ring-1 ring-highlight/60">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-accent-foreground/75">
                  In short
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-accent-foreground">
                  Shorter days → less chlorophyll → hidden colors show through.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="guide" className="mt-4 min-h-[240px]">
              <article className="rounded-xl bg-background p-4 ring-1 ring-border">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand">
                  Study guide · Biology
                </p>
                <h3 className="mt-1.5 font-serif text-[18px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                  Why leaves change color in autumn
                </h3>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {guideSections.map((section) => (
                    <div key={section.heading}>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
                        {section.heading}
                      </dt>
                      <dd className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                        {section.body}
                      </dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Key terms">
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

            <TabsContent value="flashcards" className="mt-4 min-h-[240px]">
              <ul className="flex flex-col gap-2.5">
                {previewCards.map((card) => (
                  <li
                    key={card.question}
                    className="rounded-xl bg-background p-3.5 ring-1 ring-border"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Question
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-foreground">
                      {card.question}
                    </p>
                    <div className="my-2.5 h-px bg-border" aria-hidden="true" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
                      Answer
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {card.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="quiz" className="mt-4 min-h-[240px]">
              <p className="text-[13.5px] font-medium text-foreground">
                What happens to chlorophyll as days get shorter?
              </p>
              <ul className="mt-3 flex flex-col gap-2" aria-label="Sample answers">
                {previewOptions.map((option) => (
                  <li
                    key={option.label}
                    className={
                      option.isCorrect
                        ? "flex items-center gap-2.5 rounded-lg border border-brand/30 bg-accent px-3 py-2.5 text-[13px] font-medium text-accent-foreground"
                        : "flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5 text-[13px] text-muted-foreground"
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
              <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                Correct — chlorophyll breaks down when daylight fades.
              </p>
            </TabsContent>
          </Tabs>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-background px-4 py-3 text-[12px] text-muted-foreground sm:px-5">
            <span>One question → a guide, cards, and a quiz.</span>
            <span className="hidden items-center gap-1.5 font-medium sm:inline-flex">
              <BookmarkIcon className="size-3.5" aria-hidden="true" />
              Saved to your library
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
