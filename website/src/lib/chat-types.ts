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

export type ConversationSummary = {
  id: string;
  name: string;
  preview: string;
};

export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
  deck?: FlashcardDeck;
};
