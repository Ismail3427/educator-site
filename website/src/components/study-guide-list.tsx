import {
  BookOpenIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { Card } from "@/components/ui/card";
import type { StudyGuide } from "../lib/chat-types";
import { StudyGuideContent } from "./study-guide-view";

export default function StudyGuideList({
  guides,
}: {
  guides: StudyGuide[];
}) {
  return (
    <section aria-label="Your study guides">
      <p className="mb-2.5 ml-0.5 text-[11px] font-medium text-muted-foreground">
        {guides.length} {guides.length === 1 ? "study guide" : "study guides"}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {guides.map((guide) => (
          <li key={guide.id}>
            <Card className="overflow-hidden rounded-2xl border-border/70 bg-card/90 p-0 shadow-sm">
              <details className="group/guide">
                <summary className="flex min-h-[76px] cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <BookOpenIcon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold text-card-foreground">
                      {guide.topic.trim() || "Untitled study guide"}
                    </span>
                    <span className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted-foreground">
                      {guide.description || "Open to read this study guide"}
                    </span>
                  </span>
                  <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground transition group-open/guide:rotate-180" />
                </summary>
                <div className="border-t border-border/70">
                  <StudyGuideContent guide={guide} />
                </div>
              </details>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
