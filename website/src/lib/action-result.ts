import type {
  ConversationMessage,
  ConversationSummary,
  FlashcardDeck,
  Quiz,
} from "./chat-types";

export type ActionResult = {
  ok: boolean;
  error?: string;
  reply?: string;
  conversationId?: string;
  name?: string;
  deck?: FlashcardDeck | null;
  decks?: FlashcardDeck[];
  conversations?: ConversationSummary[];
  messages?: ConversationMessage[];
  quiz?: Quiz | null;
  quizzes?: Quiz[];
};
