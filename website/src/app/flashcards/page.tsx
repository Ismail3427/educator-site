import { Suspense } from "react";
import { getFlashcardDecks } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import FlashcardDeckList from "../../components/flashcard-deck-list";

function DeckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="6"
        y="5"
        width="13"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M9 9h7M9 12h5M4 8v11a2 2 0 0 0 2 2h10"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
        icon={<DeckIcon />}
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
