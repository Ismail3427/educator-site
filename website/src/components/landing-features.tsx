import {
  BookOpenTextIcon,
  LayersIcon,
  ListChecksIcon,
  MessageSquareTextIcon,
} from "lucide-react";

const learningFeatures = [
  {
    icon: MessageSquareTextIcon,
    title: "Clear explanations",
    description:
      "Ask anything in plain language and follow up until it actually clicks.",
  },
  {
    icon: BookOpenTextIcon,
    title: "Study guides",
    description:
      "Turn a conversation into a structured review you can come back to.",
  },
  {
    icon: LayersIcon,
    title: "Flashcard decks",
    description:
      "Condense the essentials into cards and test yourself whenever you like.",
  },
  {
    icon: ListChecksIcon,
    title: "Mini-quizzes",
    description:
      "Check what stuck with quick, low-stakes questions and instant feedback.",
  },
];

export default function LandingFeatures() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-6xl px-5 sm:px-8"
    >
      <div className="border-t border-border pt-16 sm:pt-20">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
            Built for how you learn
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-balance text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl"
          >
            More than answers. A study system.
          </h2>
          <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground">
            Every conversation can become something you keep — a study guide, a
            deck of cards, or a quick quiz. All of it is free, forever.
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-border ring-1 ring-border sm:grid-cols-2 lg:grid-cols-4">
          {learningFeatures.map(({ icon: Icon, title, description }) => (
            <article key={title} className="bg-card p-6 sm:p-7">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <h3 className="mt-5 text-[15px] font-medium tracking-[-0.01em] text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
