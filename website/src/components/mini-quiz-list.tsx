"use client";

import { ListChecksIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import type { Quiz } from "../lib/chat-types";
import MiniQuiz from "./mini-quiz";

export default function MiniQuizList({ quizzes }: { quizzes: Quiz[] }) {
  return (
    <section aria-label="Your mini quizzes" className="flex flex-col gap-3">
      <p className="px-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}
      </p>
      <Card className="gap-0 overflow-hidden py-0">
        <Accordion multiple className="w-full">
          {quizzes.map((quiz) => (
            <AccordionItem
              key={quiz.id}
              value={quiz.id}
              className="px-4 sm:px-5"
            >
              <AccordionTrigger className="items-center gap-3 py-4 hover:no-underline">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
                  aria-hidden="true"
                >
                  <ListChecksIcon className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                  <span className="truncate text-sm font-medium text-foreground">
                    {quiz.topic.trim() || "Untitled mini-quiz"}
                  </span>
                  <span className="truncate text-[13px] font-normal text-muted-foreground">
                    {quiz.questions.length}{" "}
                    {quiz.questions.length === 1 ? "question" : "questions"} ·
                    Select an answer for each
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-2">
                <MiniQuiz
                  quiz={quiz}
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
