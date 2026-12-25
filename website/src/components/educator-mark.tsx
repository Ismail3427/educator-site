import { cn } from "@/lib/utils";

export default function EducatorMark({
  className,
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary font-sans text-[15px] font-semibold leading-none tracking-[-0.04em] text-primary-foreground",
        className,
      )}
    >
      e
    </span>
  );
}
