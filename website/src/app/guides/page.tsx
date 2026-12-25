import { Suspense } from "react";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { getStudyGuides } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import StudyGuideList from "../../components/study-guide-list";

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
        icon={<BookOpenIcon />}
        title="No study guides yet"
      />
    );
  }

  return <StudyGuideList guides={guides} />;
}

export default function StudyGuidesPage() {
  return (
    <main className="mx-auto w-full max-w-[820px] flex-1 py-12 pb-16 max-sm:py-[34px] max-sm:pb-12">
      <CollectionPageHeader
        description="Open a guide for a structured review of what you’ve learned."
        title="Study guides"
      />
      <Suspense
        fallback={
          <p className="m-0 py-[18px] text-sm text-muted-foreground" role="status">
            Loading your study guides...
          </p>
        }
      >
        <StudyGuidesContent />
      </Suspense>
    </main>
  );
}
