"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Quiz } from "../lib/chat-types";

type MiniQuizProps = {
  quiz: Quiz;
};

export default function MiniQuiz({ quiz }: MiniQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});

  return (
    <section className="mt-4 border-t border-line pt-3.5" aria-label={`Mini quiz: ${quiz.topic}`}>
      <header className="mb-3.5 flex flex-col gap-[3px]">
        <Badge variant="secondary" className="h-auto w-fit rounded-full px-2 py-1 text-[9px] font-bold tracking-[1.2px] text-accent-strong">
          QUICK CHECK
        </Badge>
        <h3 className="m-0 text-[15px] font-semibold text-foreground">{quiz.topic}</h3>
      </header>
      <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
        {quiz.questions.map((question, index) => {
          const hasAnswered = Object.hasOwn(answers, question.id);
          const selectedAnswer = answers[question.id];
          const correctAnswer = question.answers?.find((answer) => answer.correct);
          const isCorrect = hasAnswered && (question.answers
            ? question.answers.some((answer) => answer.id === selectedAnswer && answer.correct)
            : selectedAnswer === question.correct);

          return (
            <li className="flex flex-col gap-[9px]" key={question.id}>
              <p className="m-0 flex items-start gap-2 text-[13px] leading-relaxed text-foreground">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-background text-[11px] font-semibold text-muted">{index + 1}</span>
                {question.question}
              </p>
              <div className="flex flex-wrap gap-2 pl-7" role="group" aria-label={`Answer question ${index + 1}`}>
                {question.answers?.length
                  ? question.answers.map((answer) => (
                      <Button
                        variant="outline"
                        aria-pressed={hasAnswered && selectedAnswer === answer.id}
                        className={`h-auto min-w-[76px] rounded-lg px-3 py-[7px] text-xs ${
                          hasAnswered && selectedAnswer === answer.id
                            ? answer.correct
                              ? "border-primary bg-primary/5 font-semibold text-primary"
                              : "border-border bg-muted text-muted-foreground"
                            : "border-border bg-card text-card-foreground"
                        }`}
                        disabled={hasAnswered}
                        key={answer.id}
                        onClick={() =>
                          setAnswers((current) => ({ ...current, [question.id]: answer.id }))
                        }
                        type="button"
                      >
                        {answer.answer}
                      </Button>
                    ))
                  : [true, false].map((answer) => (
                      <Button
                        variant="outline"
                        aria-pressed={hasAnswered && selectedAnswer === answer}
                        className={`h-auto min-w-[76px] rounded-lg px-3 py-[7px] text-xs ${
                          hasAnswered && selectedAnswer === answer
                            ? isCorrect
                              ? "border-primary bg-primary/5 font-semibold text-primary"
                              : "border-border bg-muted text-muted-foreground"
                            : "border-border bg-card text-card-foreground"
                        }`}
                        disabled={hasAnswered}
                        key={String(answer)}
                        onClick={() =>
                          setAnswers((current) => ({ ...current, [question.id]: answer }))
                        }
                        type="button"
                      >
                        {answer ? "True" : "False"}
                      </Button>
                    ))}
              </div>
              {hasAnswered ? (
                <p className={`m-0 pl-7 text-xs leading-relaxed ${isCorrect ? "text-accent" : "text-foreground"}`} role="status">
                  {isCorrect
                    ? "Correct!"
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
