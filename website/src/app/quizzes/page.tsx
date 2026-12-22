import { Suspense } from "react";
import Link from "next/link";
import { getMiniQuizzes } from "../actions";
import MiniQuiz from "../../components/mini-quiz";
import type { Quiz } from "../../lib/chat-types";

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m9.5 3.5-5 4.5 5 4.5M5 8h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function QuizIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 14.4 9l5.6 2-5.6 2L12 18.5 9.6 13 4 11l5.6-2L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m18.5 17 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function QuizList({ quizzes }: { quizzes: Quiz[] }) {
  return (
    <section aria-label="Your mini quizzes">
      <p className="collection-count">
        {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}
      </p>
      <ul className="mini-quiz-list">
        {quizzes.map((quiz) => (
          <li key={quiz.id}>
            <details className="study-deck-item">
              <summary className="study-deck-summary">
                <span className="study-deck-icon study-quiz-icon" aria-hidden="true">
                  <QuizIcon />
                </span>
                <span className="study-deck-copy">
                  <span className="study-deck-title">
                    {quiz.topic.trim() || "Untitled mini-quiz"}
                  </span>
                  <span className="study-deck-subtitle">
                    Select an answer for each question
                  </span>
                </span>
                <span className="study-deck-count">
                  {quiz.questions.length}{" "}
                  {quiz.questions.length === 1 ? "question" : "questions"}
                </span>
                <span className="study-deck-chevron">
                  <ChevronIcon />
                </span>
              </summary>
              <div className="study-deck-content">
                <MiniQuiz quiz={quiz} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function QuizzesContent() {
  const result = await getMiniQuizzes();
  const quizzes = result.quizzes ?? [];

  if (!result.ok) {
    return (
      <div className="collection-state collection-error" role="alert">
        <p>{result.error ?? "Unable to load your mini-quizzes."}</p>
        <Link href="/signin">Sign in and try again</Link>
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div className="collection-state collection-empty">
        <span className="collection-empty-icon study-quiz-icon" aria-hidden="true">
          <QuizIcon />
        </span>
        <h2>No mini-quizzes yet</h2>
        <p>Ask Educator to create a quiz and it will appear here.</p>
        <Link className="collection-primary-link" href="/">
          Ask Educator
        </Link>
      </div>
    );
  }

  return <QuizList quizzes={quizzes} />;
}

export default function QuizzesPage() {
  return (
    <main className="collection-page">
      <Link className="collection-back-link" href="/">
        <BackArrowIcon />
        Back to chat
      </Link>

      <header className="collection-heading">
        <p className="collection-eyebrow">YOUR LEARNING SPACE</p>
        <h1>Mini-quizzes</h1>
        <p>Test your understanding with a quick knowledge check.</p>
      </header>

      <Suspense
        fallback={
          <p className="collection-loading" role="status">
            Loading your mini-quizzes...
          </p>
        }
      >
        <QuizzesContent />
      </Suspense>
    </main>
  );
}
