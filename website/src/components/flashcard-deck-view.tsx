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
      className="flex min-h-[132px] w-full flex-col items-start justify-between gap-3 rounded-xl border border-emerald-950/10 bg-gradient-to-br from-white to-[#f8faf7] p-[15px] text-left text-foreground transition hover:-translate-y-px hover:border-emerald-900/30 hover:bg-[#f6faf5] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30"
      type="button"
      aria-pressed={showAnswer}
      aria-label={`${showAnswer ? "Show question" : "Reveal answer"} for card ${index + 1}`}
      onClick={() => setShowAnswer((current) => !current)}
    >
      <span className="text-[9px] font-bold tracking-[1px] text-accent">{showAnswer ? "ANSWER" : "QUESTION"}</span>
      <span className="w-full text-[13px] font-medium leading-relaxed [overflow-wrap:anywhere]">
        {showAnswer ? card.back : card.front}
      </span>
      <span className="text-[10px] text-muted">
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
    <section
      className={showHeader ? "mt-4 border-t border-line pt-3.5" : ""}
      aria-label={`Flashcards: ${deck.topic}`}
    >
      {showHeader ? (
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <span className="text-[9px] font-bold tracking-[1.2px] text-accent">FLASHCARDS</span>
            <h3 className="mt-[3px] text-[15px] font-semibold text-foreground">{deck.topic}</h3>
          </div>
          <span className="whitespace-nowrap text-[11px] text-muted">{deck.cards.length} cards</span>
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-2.5 max-sm:grid-cols-1">
        {deck.cards.map((card, index) => (
          <FlashcardView card={card} index={index} key={card.id} />
        ))}
      </div>
    </section>
  );
}
