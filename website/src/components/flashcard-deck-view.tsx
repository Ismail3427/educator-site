"use client";

import { useState } from "react";
import type { Flashcard, FlashcardDeck } from "../lib/chat-types";
import { Button } from "@/components/ui/button";

function FlashcardView({
  card,
  index,
}: {
  card: Flashcard;
  index: number;
}) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <Button
      variant="outline"
      className="h-auto min-h-[132px] w-full flex-col items-start justify-between gap-3 rounded-xl border-border bg-card p-[15px] text-left text-card-foreground shadow-sm transition hover:-translate-y-px hover:border-primary/30 hover:bg-card hover:shadow-md"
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
    </Button>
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
