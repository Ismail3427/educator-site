"use client";

import { useState } from "react";
import type { Flashcard, FlashcardDeck } from "../lib/chat-types";

function FlashcardView({
  card,
  index,
}: {
  card: Flashcard;
  index: number;
}) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <button
      className="flashcard"
      type="button"
      aria-pressed={showAnswer}
      aria-label={`${showAnswer ? "Show question" : "Reveal answer"} for card ${index + 1}`}
      onClick={() => setShowAnswer((current) => !current)}
    >
      <span className="flashcard-face">{showAnswer ? "ANSWER" : "QUESTION"}</span>
      <span className="flashcard-content">
        {showAnswer ? card.back : card.front}
      </span>
      <span className="flashcard-hint">
        {showAnswer ? "Click to see question" : "Click to reveal answer"}
      </span>
    </button>
  );
}

export default function FlashcardDeckView({
  deck,
  showHeader = true,
}: {
  deck: FlashcardDeck;
  showHeader?: boolean;
}) {
  if (!deck.cards.length) {
    return null;
  }

  return (
    <section className="flashcard-deck" aria-label={`Flashcards: ${deck.topic}`}>
      {showHeader ? (
        <div className="flashcard-deck-header">
          <div>
            <span className="flashcard-deck-label">FLASHCARDS</span>
            <h3>{deck.topic}</h3>
          </div>
          <span className="flashcard-count">{deck.cards.length} cards</span>
        </div>
      ) : null}
      <div className="flashcard-grid">
        {deck.cards.map((card, index) => (
          <FlashcardView card={card} index={index} key={card.id} />
        ))}
      </div>
    </section>
  );
}
