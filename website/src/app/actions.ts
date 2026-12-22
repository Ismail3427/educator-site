"use server";

import { headers } from "next/headers";
import { SignJWT } from "jose";
import type {
  ConversationMessage,
  ConversationSummary,
  FlashcardDeck,
  Quiz,
} from "../lib/chat-types";
import { auth } from "../lib/auth";

type ActionResult = {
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

function isConversationSummary(value: unknown): value is ConversationSummary {
  return (
    value !== null &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "preview" in value &&
    typeof value.preview === "string"
  );
}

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

function normalizeQuiz(value: unknown): Quiz | null {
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
  if (
    !id ||
    typeof raw.topic !== "string" ||
    !Array.isArray(raw.questions)
  ) {
    return null;
  }

  const rawAnswers = Array.isArray(raw.answers) ? raw.answers : [];
  const answers = rawAnswers.filter(
    (answer): answer is {
      id: string;
      answer: string;
      question: string;
      correct: boolean;
    } =>
      answer !== null &&
      typeof answer === "object" &&
      "id" in answer && typeof answer.id === "string" &&
      "answer" in answer && typeof answer.answer === "string" &&
      "question" in answer && typeof answer.question === "string" &&
      "correct" in answer && typeof answer.correct === "boolean",
  );

  const questions = raw.questions.map((question, index) => {
    if (question === null || typeof question !== "object") return null;
    const candidate = question as { id?: unknown; question?: unknown; correct?: unknown };
    if (typeof candidate.question !== "string") return null;
    const questionId = typeof candidate.id === "string" ? candidate.id : String(index);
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
      ...(typeof candidate.correct === "boolean" ? { correct: candidate.correct } : {}),
    };
  });

  if (questions.some((question) => question === null)) return null;
  return { id, topic: raw.topic, questions } as Quiz;
}

function isConversationMessage(value: unknown): value is ConversationMessage {
  return (
    value !== null &&
    typeof value === "object" &&
    "role" in value &&
    (value.role === "user" || value.role === "assistant") &&
    "content" in value &&
    typeof value.content === "string" &&
    (!("deck" in value) || isFlashcardDeck(value.deck)) &&
    (!("quiz" in value) || value.quiz == null || normalizeQuiz(value.quiz) !== null)
  );
}

async function createUserJwt(
  extraClaims: Record<string, string> = {},
  includeEmail = false,
): Promise<{ token?: string; error?: string }> {
  let session;
  try {
    session = await auth.api.getSession({ headers: await headers() });
  } catch {
    return { error: "Unable to verify your Educator session." };
  }

  if (!session) {
    return { error: "Please sign in before continuing." };
  }

  const jwtSecret = process.env.JWT_SECRET;
  const encodedSecret = new TextEncoder().encode(jwtSecret ?? "");
  if (encodedSecret.byteLength < 32) {
    return { error: "JWT_SECRET must be configured with at least 32 bytes." };
  }

  try {
    const claims = {
      ...extraClaims,
      userId: session.user.id,
      ...(includeEmail ? { useremail: session.user.email } : {}),
    };
    const token = await new SignJWT(claims)
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setIssuer("educator-site")
      .setAudience("django-user-api")
      .setIssuedAt()
      .setExpirationTime("2m")
      .sign(encodedSecret);

    return { token };
  } catch (error) {
    console.error("Could not sign Django API JWT:", error);
    return { error: "Unable to authorize the Django request." };
  }
}

function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  return apiUrl?.replace(/\/+$/, "");
}

async function postToDjango(
  path: string,
  token: string,
  body?: Record<string, string>,
) {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    return { error: "NEXT_PUBLIC_API_URL is not configured." };
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });

  const result = (await response.json().catch(() => ({}))) as {
    message?: string;
    detail?: string;
    reply?: string;
    conversationId?: string;
    name?: string;
    deck?: FlashcardDeck | null;
    decks?: unknown;
    conversations?: unknown;
    messages?: unknown;
    quiz?: unknown;
    quizzes?: unknown;
  };
  if (!response.ok) {
    return {
      error:
        result.message ??
        result.detail ??
        `Django request failed (HTTP ${response.status}).`,
    };
  }

  return result;
}

export async function syncUserWithDjango(): Promise<ActionResult> {
  const jwt = await createUserJwt({}, true);
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango("/user/create/", jwt.token);
    if ("error" in result) {
      return { ok: false, error: result.error };
    }

    return { ok: true };
  } catch (error) {
    console.error("Django profile sync failed:", error);
    return {
      ok: false,
      error: "The Django profile service is unavailable. Please retry.",
    };
  }
}

export async function sendChatMessage(
  message: string,
  conversationId?: string,
): Promise<ActionResult> {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return { ok: false, error: "Enter a message before sending." };
  }

  const jwt = await createUserJwt(conversationId ? { conversationId } : {});
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = conversationId
      ? await postToDjango("/model/continue/", jwt.token, {
          content: trimmedMessage,
        })
      : await postToDjango("/model/create/", jwt.token, {
          message: trimmedMessage,
        });

    if ("error" in result) {
      return { ok: false, error: result.error };
    }
    if (!result.reply) {
      return { ok: false, error: "Django returned an empty chat response." };
    }
    if (!conversationId && !result.conversationId) {
      return {
        ok: false,
        error: "Django did not return the new conversation ID.",
      };
    }
    const quiz = result.quiz == null ? null : normalizeQuiz(result.quiz);
    if (result.quiz != null && !quiz) {
      return {
        ok: false,
        error: "Django returned an invalid quiz response.",
      };
    }

    return {
      ok: true,
      reply: result.reply,
      conversationId: result.conversationId ?? conversationId,
      deck: result.deck ?? null,
      quiz,
    };
  } catch (error) {
    console.error("Django chat request failed:", error);
    return {
      ok: false,
      error: "The Django chat service is unavailable. Please retry.",
    };
  }
}

export async function getConversations(): Promise<ActionResult> {
  const jwt = await createUserJwt();
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango("/model/conversation/get/", jwt.token);
    if ("error" in result) {
      return { ok: false, error: result.error };
    }

    const conversations = result.conversations;
    if (
      !Array.isArray(conversations) ||
      !conversations.every(isConversationSummary)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid conversations response.",
      };
    }

    return { ok: true, conversations };
  } catch (error) {
    console.error("Django conversations request failed:", error);
    return {
      ok: false,
      error: "The Django conversations service is unavailable. Please retry.",
    };
  }
}

export async function getConversationMessages(
  conversationId: string,
): Promise<ActionResult> {
  if (typeof conversationId !== "string" || !conversationId.trim()) {
    return { ok: false, error: "A conversation ID is required." };
  }

  const jwt = await createUserJwt({ conversationId });
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango(
      "/model/conversation/messages/",
      jwt.token,
    );
    if ("error" in result) {
      return { ok: false, error: result.error };
    }

    const messages = result.messages;
    if (
      result.conversationId !== conversationId ||
      !Array.isArray(messages) ||
      !messages.every(isConversationMessage)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid conversation history response.",
      };
    }

    return { ok: true, conversationId, messages };
  } catch (error) {
    console.error("Django conversation history request failed:", error);
    return {
      ok: false,
      error: "The Django conversation service is unavailable. Please retry.",
    };
  }
}

export async function getFlashcardDecks(): Promise<ActionResult> {
  const jwt = await createUserJwt();
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango("/model/deck/get/", jwt.token);
    if ("error" in result) {
      return { ok: false, error: result.error };
    }

    const decks = result.decks;
    if (!Array.isArray(decks) || !decks.every(isFlashcardDeck)) {
      return {
        ok: false,
        error: "Django returned an invalid flashcard decks response.",
      };
    }

    return { ok: true, decks };
  } catch (error) {
    console.error("Django flashcard decks request failed:", error);
    return {
      ok: false,
      error: "The Django flashcards service is unavailable. Please retry.",
    };
  }
}

export async function getMiniQuizzes(): Promise<ActionResult> {
  const jwt = await createUserJwt();
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango("/model/quiz/get/", jwt.token);
    if ("error" in result) {
      return { ok: false, error: result.error };
    }

    if (!Array.isArray(result.quizzes)) {
      return {
        ok: false,
        error: "Django returned an invalid mini-quizzes response.",
      };
    }

    const quizzes: Quiz[] = [];
    for (const rawQuiz of result.quizzes) {
      const quiz = normalizeQuiz(rawQuiz);
      if (!quiz) {
        return {
          ok: false,
          error: "Django returned an invalid mini-quiz.",
        };
      }
      quizzes.push(quiz);
    }

    return { ok: true, quizzes };
  } catch (error) {
    console.error("Django mini-quizzes request failed:", error);
    return {
      ok: false,
      error: "The Django mini-quizzes service is unavailable. Please retry.",
    };
  }
}

export async function renameConversation(
  conversationId: string,
  name: string,
): Promise<ActionResult> {
  if (typeof conversationId !== "string" || typeof name !== "string") {
    return {
      ok: false,
      error: "A conversation ID and name are required.",
    };
  }

  const trimmedName = name.trim();
  if (!conversationId.trim() || !trimmedName || trimmedName.length > 120) {
    return {
      ok: false,
      error: "Enter a conversation name between 1 and 120 characters.",
    };
  }

  const jwt = await createUserJwt({ conversationId });
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango(
      "/model/conversation/rename/",
      jwt.token,
      { name: trimmedName },
    );
    if ("error" in result) {
      return { ok: false, error: result.error };
    }
    if (
      result.conversationId !== conversationId ||
      typeof result.name !== "string"
    ) {
      return {
        ok: false,
        error: "Django returned an invalid conversation name response.",
      };
    }

    return {
      ok: true,
      conversationId: result.conversationId,
      name: result.name,
    };
  } catch (error) {
    console.error("Django conversation rename failed:", error);
    return {
      ok: false,
      error: "The Django conversations service is unavailable. Please retry.",
    };
  }
}
