"use client";

import { BookOpenTextIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import type { StudyGuide } from "../lib/chat-types";
import { StudyGuideContent } from "./study-guide-view";

export default function StudyGuideList({
  guides,
}: {
  guides: StudyGuide[];
}) {
  return (
    <section aria-label="Your study guides" className="flex flex-col gap-3">
      <p className="px-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {guides.length} {guides.length === 1 ? "study guide" : "study guides"}
      </p>
      <Card className="gap-0 overflow-hidden py-0">
        <Accordion multiple className="w-full">
          {guides.map((guide) => (
            <AccordionItem
              key={guide.id}
              value={guide.id}
              className="px-4 sm:px-5"
            >
              <AccordionTrigger className="items-center gap-3 py-4 hover:no-underline">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
                  aria-hidden="true"
                >
                  <BookOpenTextIcon className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                  <span className="truncate text-sm font-medium text-foreground">
                    {guide.topic.trim() || "Untitled study guide"}
                  </span>
                  <span className="truncate text-[13px] font-normal text-muted-foreground">
                    {guide.description || "Open to read this study guide"}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-2">
                <StudyGuideContent
                  guide={guide}
                  className="mt-0 border-0 pt-0"
                  showHeader={false}
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </section>
  );
}
