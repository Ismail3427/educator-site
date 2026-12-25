const subjects = [
  "Algebra",
  "Biology",
  "Chemistry",
  "Physics",
  "History",
  "Literature",
  "Spanish",
  "Economics",
];

export default function LandingSubjects() {
  return (
    <section
      aria-label="Subjects students study with Educator"
      className="border-y border-border bg-card"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
        <p className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Any class you&apos;re taking
        </p>
        <ul className="flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <li
              key={subject}
              className="rounded-full border border-border bg-background px-3 py-1 text-[13px] font-medium text-foreground/80"
            >
              {subject}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
