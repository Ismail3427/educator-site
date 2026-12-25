"use server";

import { createUserJwt, postToDjango } from "../lib/django-api";
import type { ActionResult } from "../lib/action-result";
import type { FlashcardDeck } from "../lib/chat-types";
import {
  isFlashcardDeck,
  normalizeQuiz,
  normalizeStudyGuide,
} from "../lib/django-response-guards";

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

    let deck: FlashcardDeck | null = null;
    if (result.deck != null) {
      if (!isFlashcardDeck(result.deck)) {
        return {
          ok: false,
          error: "Django returned an invalid flashcard deck.",
        };
      }
      deck = result.deck;
    }

    const quiz = result.quiz == null ? null : normalizeQuiz(result.quiz);
    if (result.quiz != null && !quiz) {
      return { ok: false, error: "Django returned an invalid quiz response." };
    }

    const guide =
      result.guide == null ? null : normalizeStudyGuide(result.guide);
    if (result.guide != null && !guide) {
      return {
        ok: false,
        error: "Django returned an invalid study guide response.",
      };
    }

    return {
      ok: true,
      reply: result.reply,
      conversationId: result.conversationId ?? conversationId,
      deck,
      quiz,
      guide,
    };
  } catch (error) {
    console.error("Django chat request failed:", error);
    return {
      ok: false,
      error: "The Django chat service is unavailable. Please retry.",
    };
  }
}
