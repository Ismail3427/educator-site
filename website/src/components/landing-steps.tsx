const steps = [
  {
    number: "01",
    title: "Bring the question",
    description:
      "Type it the way you would ask a tutor — a homework problem, a chapter you're stuck on, or a topic you're revising for a test.",
  },
  {
    number: "02",
    title: "Work through it together",
    description:
      "Get a clear, step-by-step explanation in plain language, then follow up until the idea makes sense. No question is too basic.",
  },
  {
    number: "03",
    title: "Keep it for test day",
    description:
      "Ask for a study guide, a flashcard deck, or a practice quiz. It is saved to your library automatically, ready for your next revision session.",
  },
];

export default function LandingSteps() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
        How it works
      </p>
      <h2
        id="how-it-works-heading"
        className="mt-3 max-w-2xl text-balance font-serif text-[clamp(2rem,4.4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-foreground"
      >
        From stuck to sorted in three steps.
      </h2>

      <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
        {steps.map((step) => (
          <li
            key={step.number}
            className="flex flex-col border-t-2 border-foreground/10 pt-6"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-highlight text-[12px] font-semibold text-highlight-foreground">
              {step.number}
            </span>
            <h3 className="mt-4 text-balance font-serif text-[22px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
              {step.title}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
