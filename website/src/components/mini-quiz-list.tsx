import type { Quiz } from "../lib/chat-types";
import MiniQuiz from "./mini-quiz";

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

export default function MiniQuizList({ quizzes }: { quizzes: Quiz[] }) {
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
                <span
                  className="study-deck-icon study-quiz-icon"
                  aria-hidden="true"
                >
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
