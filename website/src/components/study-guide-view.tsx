import { BookOpenTextIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StudyGuide } from "../lib/chat-types";
import MarkdownContent from "./markdown-content";

export function StudyGuideContent({
  guide,
  className,
  showHeader = true,
}: {
  guide: StudyGuide;
  className?: string;
  showHeader?: boolean;
}) {
  return (
    <section className={cn("mt-6 border-t border-border pt-5", className)}>
      {showHeader ? (
        <header className="flex items-start gap-3">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
            aria-hidden="true"
          >
            <BookOpenTextIcon className="size-4" />
          </span>
          <div className="min-w-0 pt-0.5">
            <Badge
              variant="outline"
              className="h-auto rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              Study guide
            </Badge>
            <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.015em] text-foreground">
              {guide.topic}
            </h3>
            {guide.description ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {guide.description}
              </p>
            ) : null}
          </div>
        </header>
      ) : null}
      <MarkdownContent
        className={cn("text-sm leading-7", showHeader && "mt-4")}
      >
        {guide.guide}
      </MarkdownContent>
    </section>
  );
}

export default function StudyGuideView({ guide }: { guide: StudyGuide }) {
  return <StudyGuideContent guide={guide} />;
}
