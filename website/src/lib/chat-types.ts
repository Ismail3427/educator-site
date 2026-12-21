export type Flashcard = {
  id: string;
  front: string;
  back: string;
};

export type FlashcardDeck = {
  deck_id: string;
  topic: string;
  cards: Flashcard[];
};
