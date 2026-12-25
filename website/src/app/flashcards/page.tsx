import type { Metadata } from "next";
import { Suspense } from "react";
import { LayersIcon } from "lucide-react";
import { getFlashcardDecks } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionLoading from "../../components/collection-loading";
import CollectionPageHeader from "../../components/collection-page-header";
import FlashcardDeckList from "../../components/flashcard-deck-list";

export const metadata: Metadata = {
  title: "Flashcard decks",
  description: "Review and practice what you've learned with flashcard decks.",
};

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
        icon={<LayersIcon />}
        title="No flashcard decks yet"
      />
    );
  }

  return <FlashcardDeckList decks={decks} />;
}

export default function FlashcardsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
      <CollectionPageHeader
        description="Review and practice what you've learned."
        title="Flashcard decks"
      />
      <div className="mt-8">
        <Suspense
          fallback={<CollectionLoading label="Loading your flashcards" />}
        >
          <FlashcardsContent />
        </Suspense>
      </div>
    </main>
  );
}
