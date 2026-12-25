import { Suspense } from "react";
import { RectangleStackIcon } from "@heroicons/react/24/outline";
import { getFlashcardDecks } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import FlashcardDeckList from "../../components/flashcard-deck-list";

async function FlashcardsContent() {
  const result = await getFlashcardDecks();
  const decks = result.decks ?? [];

  if (!result.ok) {
    return (
      <CollectionErrorState
        message={result.error ?? "Unable to load your flashcard decks."}
      />
    );
  }

  if (decks.length === 0) {
    return (
      <CollectionEmptyState
        actionLabel="Ask Educator"
        description="Ask Educator to create flashcards and your decks will appear here."
        icon={<RectangleStackIcon />}
        title="No flashcard decks yet"
      />
    );
  }

  return <FlashcardDeckList decks={decks} />;
}

export default function FlashcardsPage() {
  return (
    <main className="mx-auto w-full max-w-[820px] flex-1 py-12 pb-16 max-sm:py-[34px] max-sm:pb-12">
      <CollectionPageHeader
        description="Review and practice what you&apos;ve learned."
        title="Flashcard decks"
      />

      <Suspense
        fallback={
          <p className="m-0 py-[18px] text-xs text-muted" role="status">
            Loading your flashcards...
          </p>
        }
      >
        <FlashcardsContent />
      </Suspense>
    </main>
  );
}
