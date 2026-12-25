"use server";

import { createUserJwt, postToDjango } from "../lib/django-api";
import type { ActionResult } from "../lib/action-result";
import {
  isConversationMessage,
  isConversationSummary,
  isFlashcardDeck,
  normalizeQuiz,
  normalizeStudyGuide,
} from "../lib/django-response-guards";
import type { Quiz, StudyGuide } from "../lib/chat-types";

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

    if (
      !Array.isArray(result.conversations) ||
      !result.conversations.every(isConversationSummary)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid conversations response.",
      };
    }

    return { ok: true, conversations: result.conversations };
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

    if (
      result.conversationId !== conversationId ||
      !Array.isArray(result.messages) ||
      !result.messages.every(isConversationMessage)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid conversation history response.",
      };
    }

    return {
      ok: true,
      conversationId,
      messages: result.messages,
    };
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

    if (
      !Array.isArray(result.decks) ||
      !result.decks.every(isFlashcardDeck)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid flashcard decks response.",
      };
    }

    return { ok: true, decks: result.decks };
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
        return { ok: false, error: "Django returned an invalid mini-quiz." };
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

export async function getStudyGuides(): Promise<ActionResult> {
  const jwt = await createUserJwt();
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    const result = await postToDjango("/model/guide/get/", jwt.token);
    if ("error" in result) {
      return { ok: false, error: result.error };
    }
    if (!Array.isArray(result.guides)) {
      return {
        ok: false,
        error: "Django returned an invalid study guides response.",
      };
    }

    const guides: StudyGuide[] = [];
    for (const rawGuide of result.guides) {
      const guide = normalizeStudyGuide(rawGuide);
      if (!guide) {
        return { ok: false, error: "Django returned an invalid study guide." };
      }
      guides.push(guide);
    }

    return { ok: true, guides };
  } catch (error) {
    console.error("Django study guides request failed:", error);
    return {
      ok: false,
      error: "The Django study guides service is unavailable. Please retry.",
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
