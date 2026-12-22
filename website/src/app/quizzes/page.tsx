import { Suspense } from "react";
import { getMiniQuizzes } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import MiniQuizList from "../../components/mini-quiz-list";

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

async function QuizzesContent() {
  const result = await getMiniQuizzes();
  const quizzes = result.quizzes ?? [];

  if (!result.ok) {
    return (
      <CollectionErrorState
        message={result.error ?? "Unable to load your mini-quizzes."}
      />
    );
  }

  if (quizzes.length === 0) {
    return (
      <CollectionEmptyState
        actionLabel="Ask Educator"
        description="Ask Educator to create a quiz and it will appear here."
        icon={<QuizIcon />}
        title="No mini-quizzes yet"
      />
    );
  }

  return <MiniQuizList quizzes={quizzes} />;
}

export default function QuizzesPage() {
  return (
    <main className="mx-auto w-full max-w-[820px] flex-1 py-12 pb-16 max-sm:py-[34px] max-sm:pb-12">
      <CollectionPageHeader
        description="Test your understanding with a quick knowledge check."
        title="Mini-quizzes"
      />

      <Suspense
        fallback={
          <p className="m-0 py-[18px] text-xs text-muted" role="status">
            Loading your mini-quizzes...
          </p>
        }
      >
        <QuizzesContent />
      </Suspense>
    </main>
  );
}
