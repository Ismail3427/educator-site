import type { ReactNode } from "react";
import {
  BookOpenTextIcon,
  LayersIcon,
  MessageSquareTextIcon,
} from "lucide-react";
import EducatorLogo from "./educator-logo";

const highlights = [
  {
    icon: MessageSquareTextIcon,
    title: "Ask in plain language",
    description:
      "Get clear explanations and follow up until the idea makes sense.",
  },
  {
    icon: BookOpenTextIcon,
    title: "Keep what matters",
    description:
      "Save study guides, flashcard decks, and mini-quizzes to your library.",
  },
  {
    icon: LayersIcon,
    title: "Come back anytime",
    description:
      "Every conversation stays here, ready when your next revision starts.",
  },
];

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
      <section className="hidden lg:flex lg:flex-col lg:gap-9">
        <div>
          <EducatorLogo className="h-14 w-auto" priority />
          <h2 className="mt-6 max-w-md text-balance text-[clamp(2rem,3.6vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-foreground">
            A calmer way to understand hard things.
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-[15px] leading-relaxed text-muted-foreground">
            Ask a question, follow the thread, and keep what matters as study
            guides, flashcards, and quick quizzes — free, with no paid plan.
          </p>
        </div>
        <ul className="flex max-w-md flex-col">
          {highlights.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="flex items-start gap-3 border-t border-border py-4"
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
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
