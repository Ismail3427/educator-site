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
      <div className="rounded-2xl bg-card p-1.5 shadow-[0_28px_70px_-32px_rgb(18_45_35_/_28%)] ring-1 ring-border">
        <div className="overflow-hidden rounded-xl bg-background ring-1 ring-border/80">
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
            <EducatorMark className="size-6 rounded-md text-xs" />
            <span className="text-sm font-medium tracking-[-0.01em]">
              A study session
            </span>
            <span
              className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
              aria-hidden="true"
            >
              <span className="size-1.5 rounded-full bg-primary" />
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
            <TabsList className="h-9 w-full rounded-full bg-muted p-1">
              <TabsTrigger
                value="explanation"
                className="rounded-full text-[13px]"
              >
                Explanation
              </TabsTrigger>
              <TabsTrigger
                value="flashcards"
                className="rounded-full text-[13px]"
              >
                Flashcards
              </TabsTrigger>
              <TabsTrigger value="quiz" className="rounded-full text-[13px]">
                Quiz
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explanation" className="mt-4 min-h-52">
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

            <TabsContent value="flashcards" className="mt-4 min-h-52">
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

            <TabsContent value="quiz" className="mt-4 min-h-52">
              <p className="text-[13.5px] font-medium text-foreground">
                What happens to chlorophyll as days get shorter?
              </p>
              <ul className="mt-3 flex flex-col gap-2" aria-label="Sample answers">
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
            <span>One question, three ways to keep it.</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] sm:inline">
              Saved automatically
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
