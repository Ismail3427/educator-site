"use client";

import { useState } from "react";
import type { Quiz } from "../lib/chat-types";

type MiniQuizProps = {
  quiz: Quiz;
};

export default function MiniQuiz({ quiz }: MiniQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});

  return (
    <section className="mini-quiz" aria-label={`Mini quiz: ${quiz.topic}`}>
      <header className="mini-quiz-header">
        <span className="mini-quiz-label">QUICK CHECK</span>
        <h3>{quiz.topic}</h3>
      </header>
      <ol className="mini-quiz-questions">
        {quiz.questions.map((question, index) => {
          const hasAnswered = Object.hasOwn(answers, question.id);
          const selectedAnswer = answers[question.id];
          const correctAnswer = question.answers?.find((answer) => answer.correct);
          const isCorrect = hasAnswered && (question.answers
            ? question.answers.some((answer) => answer.id === selectedAnswer && answer.correct)
            : selectedAnswer === question.correct);

          return (
            <li className="mini-quiz-question" key={question.id}>
              <p className="mini-quiz-prompt">
                <span className="mini-quiz-number">{index + 1}</span>
                {question.question}
              </p>
              <div className="mini-quiz-options" role="group" aria-label={`Answer question ${index + 1}`}>
                {question.answers?.length
                  ? question.answers.map((answer) => (
                      <button
                        aria-pressed={hasAnswered && selectedAnswer === answer.id}
                        className={`mini-quiz-option${
                          hasAnswered && selectedAnswer === answer.id
                            ? answer.correct
                              ? " is-correct"
                              : " is-incorrect"
                            : ""
                        }`}
                        disabled={hasAnswered}
                        key={answer.id}
                        onClick={() =>
                          setAnswers((current) => ({ ...current, [question.id]: answer.id }))
                        }
                        type="button"
                      >
                        {answer.answer}
                      </button>
                    ))
                  : [true, false].map((answer) => (
                      <button
                        aria-pressed={hasAnswered && selectedAnswer === answer}
                        className={`mini-quiz-option${
                          hasAnswered && selectedAnswer === answer
                            ? isCorrect
                              ? " is-correct"
                              : " is-incorrect"
                            : ""
                        }`}
                        disabled={hasAnswered}
                        key={String(answer)}
                        onClick={() =>
                          setAnswers((current) => ({ ...current, [question.id]: answer }))
                        }
                        type="button"
                      >
                        {answer ? "True" : "False"}
                      </button>
                    ))}
              </div>
              {hasAnswered ? (
                <p className={`mini-quiz-feedback${isCorrect ? " is-correct" : " is-incorrect"}`} role="status">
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
