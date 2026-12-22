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
      <p className="mb-2.5 ml-0.5 text-[11px] font-medium text-slate-500">
        {decks.length} {decks.length === 1 ? "deck" : "decks"}
      </p>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {decks.map((deck) => (
          <li key={deck.deck_id}>
            <details className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-white/80 shadow-sm transition open:border-emerald-900/20 open:bg-white/95 open:shadow-md">
              <summary className="flex min-h-[78px] cursor-pointer list-none items-center gap-[13px] px-4 py-3 focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-accent/30 [&::-webkit-details-marker]:hidden max-sm:gap-[9px] max-sm:p-[11px]">
                <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-[#e8f0f1] text-accent [&_svg]:size-[22px]" aria-hidden="true">
                  <DeckIcon />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2f3d33]">
                    {deck.topic.trim() || "Untitled deck"}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Click to review your cards
                  </span>
                </span>
                <span className="whitespace-nowrap rounded-full border border-amber-900/10 bg-[#f8f6ef] px-[9px] py-1.5 text-[10px] font-semibold text-[#756742] max-sm:px-[7px] max-sm:py-[5px] max-sm:text-[9px]">
                  {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
                </span>
                <span className="grid size-7 shrink-0 place-items-center rounded-[9px] text-slate-500 transition group-open:rotate-180 group-open:bg-emerald-50 [&_svg]:size-[17px]">
                  <ChevronIcon />
                </span>
              </summary>
              <div className="px-4 pb-4 max-sm:px-[11px] max-sm:pb-[11px]">
                {deck.cards.length ? (
                  <FlashcardDeckView deck={deck} showHeader={false} />
                ) : (
                  <p className="m-0 py-4 text-xs text-muted">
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
