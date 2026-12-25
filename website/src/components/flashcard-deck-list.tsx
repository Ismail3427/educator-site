"use client";

import { LayersIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import type { FlashcardDeck } from "../lib/chat-types";
import FlashcardDeckView from "./flashcard-deck-view";

export default function FlashcardDeckList({
  decks,
}: {
  decks: FlashcardDeck[];
}) {
  return (
    <section aria-label="Your flashcard decks" className="flex flex-col gap-3">
      <p className="px-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {decks.length} {decks.length === 1 ? "deck" : "decks"}
      </p>
      <Card className="gap-0 overflow-hidden py-0">
        <Accordion multiple className="w-full">
          {decks.map((deck) => (
            <AccordionItem
              key={deck.deck_id}
              value={deck.deck_id}
              className="px-4 sm:px-5"
            >
              <AccordionTrigger className="items-center gap-3 py-4 hover:no-underline">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
                  aria-hidden="true"
                >
                  <LayersIcon className="size-4" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                  <span className="truncate text-sm font-medium text-foreground">
                    {deck.topic.trim() || "Untitled deck"}
                  </span>
                  <span className="truncate text-[13px] font-normal text-muted-foreground">
                    {deck.cards.length}{" "}
                    {deck.cards.length === 1 ? "card" : "cards"} · Open to
                    review
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-5 pt-2">
                {deck.cards.length ? (
                  <FlashcardDeckView deck={deck} showHeader={false} />
                ) : (
                  <p className="py-3 text-sm text-muted-foreground">
                    This deck doesn&apos;t have any cards yet.
                  </p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </section>
  );
}
