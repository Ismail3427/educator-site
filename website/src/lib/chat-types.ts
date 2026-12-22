export type Flashcard = {
  id: string;
  front: string;
  back: string;
};

export type QuizAnswer = {
  id: string;
  answer: string;
  correct: boolean;
};

export type Question = {
  id: string;
  question: string;
  answers?: QuizAnswer[];
  correct?: boolean;
};

export type Quiz = {
  id: string;
  topic: string;
  questions: Question[];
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
  quiz?: Quiz;
};
