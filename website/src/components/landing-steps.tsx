const steps = [
  {
    number: "01",
    title: "Ask",
    description:
      "Type a question the way you would ask a tutor — a concept, a problem, or a topic you are revising.",
  },
  {
    number: "02",
    title: "Understand",
    description:
      "Get a clear explanation in plain language, then follow up until the idea feels solid.",
  },
  {
    number: "03",
    title: "Keep",
    description:
      "Ask for a study guide, a flashcard deck, or a quiz. It is saved to your library automatically.",
  },
];

export default function LandingSteps() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20"
    >
      <div className="border-t border-border pt-16 sm:pt-20">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
          How it works
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-3 max-w-xl text-balance text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl"
        >
          Three moves, one calmer study habit.
        </h2>

        <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-10">
          {steps.map((step) => (
            <li
              key={step.number}
              className="flex flex-col border-t border-border pt-5"
            >
              <span className="font-mono text-[11px] tracking-[0.16em] text-primary">
                {step.number}
              </span>
              <h3 className="mt-3 text-lg font-medium tracking-[-0.015em] text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
