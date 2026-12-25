import type { Metadata } from "next";
import { Suspense } from "react";
import { BookOpenTextIcon } from "lucide-react";
import { getStudyGuides } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionLoading from "../../components/collection-loading";
import CollectionPageHeader from "../../components/collection-page-header";
import StudyGuideList from "../../components/study-guide-list";

export const metadata: Metadata = {
  title: "Study guides",
  description:
    "Open a study guide for a structured review of what you've learned.",
};

async function StudyGuidesContent() {
  const result = await getStudyGuides();
  const guides = result.guides ?? [];

  if (!result.ok) {
    return (
      <CollectionErrorState
        message={result.error ?? "Unable to load your study guides."}
      />
    );
  }

  if (guides.length === 0) {
    return (
      <CollectionEmptyState
        actionLabel="Ask Educator"
        description="Ask Educator to create a study guide and it will appear here."
        icon={<BookOpenTextIcon />}
        title="No study guides yet"
      />
    );
  }

  return <StudyGuideList guides={guides} />;
}

export default function StudyGuidesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
      <CollectionPageHeader
        description="Open a guide for a structured review of what you've learned."
        title="Study guides"
      />
      <div className="mt-8">
        <Suspense
          fallback={<CollectionLoading label="Loading your study guides" />}
        >
          <StudyGuidesContent />
        </Suspense>
      </div>
    </main>
  );
}
