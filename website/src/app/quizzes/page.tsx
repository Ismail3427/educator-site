import type { Metadata } from "next";
import { Suspense } from "react";
import { ListChecksIcon } from "lucide-react";
import { getMiniQuizzes } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionLoading from "../../components/collection-loading";
import CollectionPageHeader from "../../components/collection-page-header";
import MiniQuizList from "../../components/mini-quiz-list";

export const metadata: Metadata = {
  title: "Mini-quizzes",
  description: "Test your understanding with quick knowledge checks.",
};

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
        icon={<ListChecksIcon />}
        title="No mini-quizzes yet"
      />
    );
  }

  return <MiniQuizList quizzes={quizzes} />;
}

export default function QuizzesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
      <CollectionPageHeader
        description="Test your understanding with a quick knowledge check."
        title="Mini-quizzes"
      />
      <div className="mt-8">
        <Suspense
          fallback={<CollectionLoading label="Loading your mini-quizzes" />}
        >
          <QuizzesContent />
        </Suspense>
      </div>
    </main>
  );
}
