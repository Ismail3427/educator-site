"use client";

import { useState } from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Quiz } from "../lib/chat-types";

type MiniQuizProps = {
  quiz: Quiz;
  className?: string;
  showHeader?: boolean;
};

export default function MiniQuiz({
  quiz,
  className,
  showHeader = true,
}: MiniQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});

  return (
    <section
      className={cn("mt-6 border-t border-border pt-5", className)}
      aria-label={`Mini quiz: ${quiz.topic}`}
    >
      {showHeader ? (
        <header className="mb-4 flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
            Quick check
          </span>
          <h3 className="text-base font-semibold tracking-[-0.015em] text-foreground">
            {quiz.topic}
          </h3>
        </header>
      ) : null}

      <ol className="flex flex-col gap-5">
        {quiz.questions.map((question, index) => {
          const hasAnswered = Object.hasOwn(answers, question.id);
          const selectedAnswer = answers[question.id];
          const correctAnswer = question.answers?.find(
            (answer) => answer.correct,
          );
          const isCorrect =
            hasAnswered &&
            (question.answers
              ? question.answers.some(
                  (answer) => answer.id === selectedAnswer && answer.correct,
                )
              : selectedAnswer === question.correct);
          const options = question.answers?.length
            ? question.answers.map((answer) => ({
                id: answer.id,
                label: answer.answer,
                correct: Boolean(answer.correct),
              }))
            : [true, false].map((answer) => ({
                id: String(answer),
                label: answer ? "True" : "False",
                correct: answer === question.correct,
              }));

          return (
            <li className="flex flex-col gap-2.5" key={question.id}>
              <p className="flex items-start gap-2.5 text-[15px] leading-relaxed text-foreground">
                <span
                  className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] font-medium text-muted-foreground"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                {question.question}
              </p>

              <div
                className="flex flex-wrap gap-2 sm:pl-7"
                role="group"
                aria-label={`Answer question ${index + 1}`}
              >
                {options.map((option) => {
                  const isSelected =
                    hasAnswered && String(selectedAnswer) === option.id;
                  const showAsCorrect = hasAnswered && option.correct;

                  return (
                    <Button
                      key={option.id}
                      type="button"
                      variant="outline"
                      disabled={hasAnswered}
                      aria-pressed={isSelected}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [question.id]: question.answers?.length
                            ? option.id
                            : option.correct,
                        }))
                      }
                      className={cn(
                        "h-auto min-h-9 rounded-full px-3.5 py-1.5 text-[13px] font-normal disabled:opacity-100",
                        !hasAnswered &&
                          "bg-card hover:border-primary/40 hover:bg-secondary",
                        showAsCorrect &&
                          "border-primary bg-accent font-medium text-accent-foreground",
                        isSelected &&
                          !option.correct &&
                          "border-destructive/40 bg-destructive/10 text-destructive",
                        hasAnswered &&
                          !isSelected &&
                          !option.correct &&
                          "border-border text-muted-foreground",
                      )}
                    >
                      {option.label}
                      {showAsCorrect ? <CheckIcon aria-hidden="true" /> : null}
                      {isSelected && !option.correct ? (
                        <XIcon aria-hidden="true" />
                      ) : null}
                    </Button>
                  );
                })}
              </div>

              {hasAnswered ? (
                <p
                  className={cn(
                    "flex items-start gap-1.5 text-[13px] leading-relaxed sm:pl-7",
                    isCorrect ? "text-primary" : "text-muted-foreground",
                  )}
                  role="status"
                >
                  {isCorrect ? (
                    <CheckIcon
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <XIcon
                      className="mt-0.5 size-3.5 shrink-0 text-destructive"
                      aria-hidden="true"
                    />
                  )}
                  {isCorrect
                    ? "Correct."
                    : `Not quite. The correct answer is ${correctAnswer?.answer ?? (question.correct ? "True" : "False")}.`}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
