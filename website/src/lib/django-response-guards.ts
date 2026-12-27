import type {
  ConversationMessage,
  ConversationSummary,
  FlashcardDeck,
  Quiz,
  StudyGuide,
} from "./chat-types";

export function isConversationSummary(
  value: unknown,
): value is ConversationSummary {
  return (
    value !== null &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

export function isFlashcardDeck(value: unknown): value is FlashcardDeck {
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

export function normalizeQuiz(value: unknown): Quiz | null {
  if (value === null || typeof value !== "object") return null;

  const raw = value as {
    id?: unknown;
    quiz_id?: unknown;
    topic?: unknown;
    questions?: unknown;
    answers?: unknown;
  };
  const rawId = raw.id ?? raw.quiz_id;
  const id =
    typeof rawId === "string"
      ? rawId
      : typeof rawId === "number" && Number.isFinite(rawId)
        ? String(rawId)
        : null;
  if (!id || typeof raw.topic !== "string" || !Array.isArray(raw.questions)) {
    return null;
  }

  const answers = Array.isArray(raw.answers)
    ? raw.answers.filter(
        (
          answer,
        ): answer is {
          id: string;
          answer: string;
          question: string;
          correct: boolean;
        } =>
          answer !== null &&
          typeof answer === "object" &&
          "id" in answer &&
          typeof answer.id === "string" &&
          "answer" in answer &&
          typeof answer.answer === "string" &&
          "question" in answer &&
          typeof answer.question === "string" &&
          "correct" in answer &&
          typeof answer.correct === "boolean",
      )
    : [];

  const questions = raw.questions.map((question, index) => {
    if (question === null || typeof question !== "object") return null;
    const candidate = question as {
      id?: unknown;
      question?: unknown;
      correct?: unknown;
    };
    if (typeof candidate.question !== "string") return null;

    const questionId =
      typeof candidate.id === "string" ? candidate.id : String(index);
    const choices = answers
      .filter((answer) => answer.question === questionId)
      .map(({ id: answerId, answer, correct }) => ({
        id: answerId,
        answer,
        correct,
      }));

    return {
      id: questionId,
      question: candidate.question,
      ...(choices.length ? { answers: choices } : {}),
      ...(typeof candidate.correct === "boolean"
        ? { correct: candidate.correct }
        : {}),
    };
  });

  if (questions.some((question) => question === null)) return null;
  return { id, topic: raw.topic, questions } as Quiz;
}

export function normalizeStudyGuide(value: unknown): StudyGuide | null {
  if (value === null || typeof value !== "object") return null;

  const raw = value as {
    id?: unknown;
    guide_id?: unknown;
    topic?: unknown;
    description?: unknown;
    guide?: unknown;
  };
  const rawId = raw.id ?? raw.guide_id;
  const id =
    typeof rawId === "string"
      ? rawId
      : typeof rawId === "number" && Number.isFinite(rawId)
        ? String(rawId)
        : null;

  if (!id || typeof raw.topic !== "string" || typeof raw.guide !== "string") {
    return null;
  }

  return {
    id,
    topic: raw.topic,
    description: typeof raw.description === "string" ? raw.description : "",
    guide: raw.guide,
  };
}

export function isConversationMessage(
  value: unknown,
): value is ConversationMessage {
  return (
    value !== null &&
    typeof value === "object" &&
    "role" in value &&
    (value.role === "user" || value.role === "assistant") &&
    "content" in value &&
    typeof value.content === "string" &&
    (!("imageUrl" in value) || typeof value.imageUrl === "string") &&
    (!("deck" in value) || isFlashcardDeck(value.deck)) &&
    (!("quiz" in value) ||
      value.quiz == null ||
      normalizeQuiz(value.quiz) !== null) &&
    (!("guide" in value) ||
      value.guide == null ||
      normalizeStudyGuide(value.guide) !== null)
  );
}
