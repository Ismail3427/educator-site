import type {
  ConversationMessage,
  ConversationSummary,
  FlashcardDeck,
  Quiz,
  StudyGuide,
} from "./chat-types";

export type ActionResult = {
  ok: boolean;
  error?: string;
  reply?: string;
  assistantMessage?: ConversationMessage;
  imageUrl?: string;
  conversationId?: string;
  name?: string;
  deck?: FlashcardDeck | null;
  decks?: FlashcardDeck[];
  conversations?: ConversationSummary[];
  messages?: ConversationMessage[];
  quiz?: Quiz | null;
  quizzes?: Quiz[];
  guide?: StudyGuide | null;
  guides?: StudyGuide[];
};
