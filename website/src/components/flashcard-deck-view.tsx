"use client";

import { useState } from "react";
import { RotateCwIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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
      type="button"
      aria-pressed={showAnswer}
      aria-label={`${showAnswer ? "Show question" : "Reveal answer"} for card ${index + 1}`}
      onClick={() => setShowAnswer((current) => !current)}
      className={cn(
        "flex min-h-36 w-full flex-col items-start justify-between gap-3 rounded-xl p-4 text-left outline-none ring-1 transition focus-visible:ring-2 focus-visible:ring-ring",
        showAnswer
          ? "bg-accent ring-primary/25"
          : "bg-card ring-border hover:shadow-sm hover:ring-primary/35",
      )}
    >
      <Badge
        variant="outline"
        className={cn(
          "h-auto rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
          showAnswer
            ? "border-primary/30 text-primary"
            : "text-muted-foreground",
        )}
      >
        {showAnswer ? "Answer" : "Question"}
      </Badge>
      <span className="w-full text-sm font-medium leading-relaxed text-foreground [overflow-wrap:anywhere]">
        {showAnswer ? card.back : card.front}
      </span>
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <RotateCwIcon className="size-3" aria-hidden="true" />
        {showAnswer ? "Show question" : "Reveal answer"}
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
      className={showHeader ? "mt-6 border-t border-border pt-5" : ""}
      aria-label={`Flashcards: ${deck.topic}`}
    >
      {showHeader ? (
        <div className="mb-3.5 flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
              Flashcards
            </p>
            <h3 className="mt-1 text-base font-semibold tracking-[-0.015em] text-foreground">
              {deck.topic}
            </h3>
          </div>
          <span className="whitespace-nowrap pb-0.5 text-xs text-muted-foreground">
            {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
          </span>
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        {deck.cards.map((card, index) => (
          <FlashcardView card={card} index={index} key={card.id} />
        ))}
      </div>
    </section>
  );
}
