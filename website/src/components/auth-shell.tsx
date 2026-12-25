import type { ReactNode } from "react";
import {
  BookOpenTextIcon,
  LayersIcon,
  PencilLineIcon,
} from "lucide-react";
import EducatorLogo from "./educator-logo";

const highlights = [
  {
    icon: PencilLineIcon,
    title: "Homework help, step by step",
    description:
      "Get a clear explanation you can follow, then ask follow-up questions until it clicks.",
  },
  {
    icon: BookOpenTextIcon,
    title: "Revision that's ready to use",
    description:
      "Turn any topic into study guides, flashcard decks, and practice quizzes.",
  },
  {
    icon: LayersIcon,
    title: "Everything in one library",
    description:
      "Conversations, guides, cards, and quizzes wait for you when test week arrives.",
  },
];

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
      <section className="hidden lg:flex lg:flex-col lg:gap-9">
        <div>
          <EducatorLogo className="h-14 w-auto" priority />
          <h2 className="mt-6 max-w-md text-balance font-serif text-[clamp(2rem,3.6vw,2.9rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-foreground">
            Study help that{" "}
            <span className="marker-swipe inline-block">shows its work.</span>
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-[15px] leading-relaxed text-muted-foreground">
            Sign in to ask questions, work through tough topics, and keep study
            guides, flashcards, and quizzes in one place — free for students,
            with no paid plan.
          </p>
        </div>
        <ul className="flex max-w-md flex-col">
          {highlights.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="flex items-start gap-3 border-t border-border py-4"
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"
                aria-hidden="true"
              >
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto flex w-full max-w-[420px] justify-center lg:justify-self-end">
        {children}
      </div>
    </main>
  );
}
