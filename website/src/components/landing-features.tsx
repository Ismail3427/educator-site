import {
  BookOpenTextIcon,
  ClockIcon,
  LayersIcon,
  LightbulbIcon,
  ListChecksIcon,
  PencilLineIcon,
} from "lucide-react";

const studyUses = [
  {
    icon: PencilLineIcon,
    title: "Homework help, step by step",
    description:
      "Bring a problem you're stuck on and see how to get from the question to the answer — not just the final number.",
    prompt: "I don't get how to solve 2x + 5 = 17.",
  },
  {
    icon: LightbulbIcon,
    title: "Explained until it clicks",
    description:
      "Ask for a simpler explanation, a real-world example, or a different angle — then follow up as many times as you need.",
    prompt: "Can you explain that in a simpler way?",
  },
  {
    icon: BookOpenTextIcon,
    title: "Revision guides for test week",
    description:
      "Turn a chapter or unit into a clear review sheet with the key ideas, terms, and formulas you need to know.",
    prompt: "Make a study guide for the cell cycle.",
  },
  {
    icon: LayersIcon,
    title: "Flashcards for the must-knows",
    description:
      "Turn vocabulary, dates, and formulas into a deck you can test yourself with whenever you have five minutes.",
    prompt: "Make flashcards for the French Revolution.",
  },
  {
    icon: ListChecksIcon,
    title: "Practice quizzes before the test",
    description:
      "Check what actually stuck with short questions and instant feedback, so you know what to review next.",
    prompt: "Quiz me on basic Spanish verbs.",
  },
  {
    icon: ClockIcon,
    title: "Help whenever you're studying",
    description:
      "Homework at 11pm, a quick revision session, or a Sunday catch-up — ask your question and get an answer right away.",
    prompt: "What is compound interest?",
  },
];

export default function LandingFeatures() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
          Built for students
        </p>
        <h2
          id="features-heading"
          className="mt-3 text-balance font-serif text-[clamp(2rem,4.4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground"
        >
          Built for the way you actually study.
        </h2>
        <p className="mt-4 max-w-xl text-pretty text-[15.5px] leading-relaxed text-muted-foreground">
          Homework, revision, and exam prep — ask in your own words and get
          help that teaches you the material instead of just handing over an
          answer.
        </p>
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {studyUses.map(({ icon: Icon, title, description, prompt }) => (
          <li
            key={title}
            className="flex flex-col rounded-2xl bg-card p-6 ring-1 ring-border transition hover:ring-foreground/20"
          >
            <span
              className="grid size-10 place-items-center rounded-xl bg-highlight/70 text-highlight-foreground"
              aria-hidden="true"
            >
              <Icon className="size-5" />
            </span>
            <h3 className="mt-5 font-serif text-[21px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
              {title}
            </h3>
            <p className="mt-2 flex-1 text-[14px] leading-relaxed text-muted-foreground">
              {description}
            </p>
            <p className="mt-5 border-t border-dashed border-border pt-4 text-[13px] leading-relaxed text-foreground/75">
              <span className="font-semibold text-brand">Try asking:</span>{" "}
              &ldquo;{prompt}&rdquo;
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
