import type { FlashcardDeck } from "../lib/chat-types";
import FlashcardDeckView from "./flashcard-deck-view";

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

export default function FlashcardDeckList({
  decks,
}: {
  decks: FlashcardDeck[];
}) {
  return (
    <section aria-label="Your flashcard decks">
      <p className="collection-count">
        {decks.length} {decks.length === 1 ? "deck" : "decks"}
      </p>
      <ul className="flashcard-deck-list">
        {decks.map((deck) => (
          <li key={deck.deck_id}>
            <details className="study-deck-item">
              <summary className="study-deck-summary">
                <span className="study-deck-icon" aria-hidden="true">
                  <DeckIcon />
                </span>
                <span className="study-deck-copy">
                  <span className="study-deck-title">
                    {deck.topic.trim() || "Untitled deck"}
                  </span>
                  <span className="study-deck-subtitle">
                    Click to review your cards
                  </span>
                </span>
                <span className="study-deck-count">
                  {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
                </span>
                <span className="study-deck-chevron">
                  <ChevronIcon />
                </span>
              </summary>
              <div className="study-deck-content">
                {deck.cards.length ? (
                  <FlashcardDeckView deck={deck} showHeader={false} />
                ) : (
                  <p className="study-deck-empty">
                    This deck doesn&apos;t have any cards yet.
                  </p>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
