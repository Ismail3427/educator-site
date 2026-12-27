import type {
  ConversationMessage,
  FlashcardDeck,
  Quiz,
  StudyGuide,
} from "./chat-types";

export const EMPTY_MESSAGES: ConversationMessage[] = [];

const CONVERSATION_UPDATED_EVENT = "educator-conversation-updated";
const messageSnapshots = new Map<
  string,
  { serialized: string | null; messages: ConversationMessage[] }
>();

function isFlashcardDeck(value: unknown): value is FlashcardDeck {
  return (
    value !== null &&
    typeof value === "object" &&
    "deck_id" in value &&
    typeof value.deck_id === "string" &&
    "topic" in value &&
    typeof value.topic === "string" &&
    "cards" in value &&
    Array.isArray(value.cards) &&
    value.cards.every(
      (card) =>
        card !== null &&
        typeof card === "object" &&
        "id" in card &&
        typeof card.id === "string" &&
        "front" in card &&
        typeof card.front === "string" &&
        "back" in card &&
        typeof card.back === "string",
    )
  );
}

function isQuiz(value: unknown): value is Quiz {
  return (
    value !== null &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "topic" in value &&
    typeof value.topic === "string" &&
    "questions" in value &&
    Array.isArray(value.questions) &&
    value.questions.every(
      (question) =>
        question !== null &&
        typeof question === "object" &&
        "id" in question &&
        typeof question.id === "string" &&
        "question" in question &&
        typeof question.question === "string" &&
        (("correct" in question && typeof question.correct === "boolean") ||
          ("answers" in question &&
            Array.isArray(question.answers) &&
            question.answers.every(
              (answer: unknown) =>
                answer !== null &&
                typeof answer === "object" &&
                "id" in answer &&
                typeof answer.id === "string" &&
                "answer" in answer &&
                typeof answer.answer === "string" &&
                "correct" in answer &&
                typeof answer.correct === "boolean",
            ))),
    )
  );
}

function isStudyGuide(value: unknown): value is StudyGuide {
  return (
    value !== null &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "topic" in value &&
    typeof value.topic === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "guide" in value &&
    typeof value.guide === "string"
  );
}

function isChatMessageList(value: unknown): value is ConversationMessage[] {
  return (
    Array.isArray(value) &&
    value.every(
      (message) =>
        message !== null &&
        typeof message === "object" &&
        "role" in message &&
        (message.role === "user" || message.role === "assistant") &&
        "content" in message &&
        typeof message.content === "string" &&
        (!("imageUrl" in message) || typeof message.imageUrl === "string") &&
        (!("deck" in message) || isFlashcardDeck(message.deck)) &&
        (!("quiz" in message) || isQuiz(message.quiz)) &&
        (!("guide" in message) || isStudyGuide(message.guide)),
    )
  );
}

export function getStoredMessages(
  conversationId?: string,
): ConversationMessage[] {
  if (!conversationId || typeof window === "undefined") {
    return EMPTY_MESSAGES;
  }

  const storageKey = `educator-conversation:${conversationId}`;
  const serialized = sessionStorage.getItem(storageKey);
  const snapshot = messageSnapshots.get(conversationId);
  if (snapshot?.serialized === serialized) {
    return snapshot.messages;
  }
  if (!serialized) {
    messageSnapshots.set(conversationId, {
      serialized: null,
      messages: EMPTY_MESSAGES,
    });
    return EMPTY_MESSAGES;
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (isChatMessageList(parsed)) {
      messageSnapshots.set(conversationId, { serialized, messages: parsed });
      return parsed;
    }
  } catch {
    sessionStorage.removeItem(storageKey);
  }

  sessionStorage.removeItem(storageKey);
  messageSnapshots.set(conversationId, {
    serialized: null,
    messages: EMPTY_MESSAGES,
  });
  return EMPTY_MESSAGES;
}

export function mergeStoredAttachments(
  messages: ConversationMessage[],
  cachedMessages: ConversationMessage[],
): ConversationMessage[] {
  return messages.map((message, index) => {
    const cachedMessage = cachedMessages[index];
    if (
      message.role !== "assistant" ||
      cachedMessage?.role !== "assistant" ||
      cachedMessage.content !== message.content
    ) {
      return message;
    }

    return {
      ...message,
      ...(!message.deck && cachedMessage.deck
        ? { deck: cachedMessage.deck }
        : {}),
      ...(!message.quiz && cachedMessage.quiz
        ? { quiz: cachedMessage.quiz }
        : {}),
      ...(!message.guide && cachedMessage.guide
        ? { guide: cachedMessage.guide }
        : {}),
    };
  });
}

export function subscribeToMessages(
  conversationId: string | undefined,
  onStoreChange: () => void,
) {
  if (!conversationId) {
    return () => {};
  }

  const storageKey = `educator-conversation:${conversationId}`;
  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CONVERSATION_UPDATED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CONVERSATION_UPDATED_EVENT, onStoreChange);
  };
}

export function saveMessages(
  conversationId: string,
  messages: ConversationMessage[],
) {
  const serialized = JSON.stringify(messages);
  sessionStorage.setItem(`educator-conversation:${conversationId}`, serialized);
  messageSnapshots.set(conversationId, { serialized, messages });
  window.dispatchEvent(new Event(CONVERSATION_UPDATED_EVENT));
}
