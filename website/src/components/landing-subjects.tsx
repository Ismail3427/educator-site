"use client";

import { useState } from "react";
import { PauseIcon, PlayIcon } from "lucide-react";

const classQuestions = [
  {
    subject: "Algebra II",
    question: "Why does the quadratic formula have a ± in it?",
  },
  {
    subject: "AP Biology",
    question: "How does the cell cycle know when to move from G1 to S?",
  },
  {
    subject: "Chemistry",
    question: "How do I balance Fe + O₂ → Fe₂O₃?",
  },
  {
    subject: "Physics",
    question: "Why doesn't a heavier object fall faster in a vacuum?",
  },
  {
    subject: "World History",
    question: "What actually caused the fall of the Roman Empire?",
  },
  {
    subject: "English Literature",
    question: "What does the green light symbolize in The Great Gatsby?",
  },
  {
    subject: "Spanish",
    question: "When do I use ser instead of estar?",
  },
  {
    subject: "Economics",
    question: "How does raising interest rates lower inflation?",
  },
  {
    subject: "Calculus",
    question: "What is a derivative, in plain English?",
  },
];

function QuestionCard({
  subject,
  question,
}: (typeof classQuestions)[number]) {
  return (
    <li className="flex w-[19rem] shrink-0 flex-col rounded-2xl bg-background p-5 ring-1 ring-border sm:w-[22rem] sm:p-6">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
        {subject}
      </span>
      <p className="mt-3 text-pretty font-serif text-[19px] font-medium leading-snug tracking-[-0.01em] text-foreground">
        &ldquo;{question}&rdquo;
      </p>
    </li>
  );
}

export default function LandingSubjects() {
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isPaused = userPaused || hovered;

  return (
    <section
      aria-labelledby="class-questions-heading"
      className="border-y border-border bg-card py-7 sm:py-9"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div>
          <h2
            id="class-questions-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand"
          >
            Any class you&apos;re taking
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
            Example questions students bring to Educator.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUserPaused((value) => !value)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {userPaused ? (
            <PlayIcon className="size-3.5" aria-hidden="true" />
          ) : (
            <PauseIcon className="size-3.5" aria-hidden="true" />
          )}
          {userPaused ? "Resume" : "Pause"}
          <span className="sr-only"> scrolling class questions</span>
        </button>
      </div>

      <div
        className="marquee-mask relative mt-6 overflow-hidden motion-reduce:overflow-x-auto"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className="marquee-track flex w-max"
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className="flex shrink-0 gap-4 pr-4"
            >
              {classQuestions.map((item) => (
                <QuestionCard key={item.subject} {...item} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
