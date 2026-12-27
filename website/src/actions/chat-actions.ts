"use server";

import { createUserJwt, postToDjango } from "../lib/django-api";
import type { ActionResult } from "../lib/action-result";
import type { FlashcardDeck } from "../lib/chat-types";
import {
  isFlashcardDeck,
  isConversationMessage,
  normalizeQuiz,
  normalizeStudyGuide,
} from "../lib/django-response-guards";

export async function sendChatMessage(
  formData: FormData,
  conversationId?: string,
): Promise<ActionResult> {
  const message = formData.get("message");
  const trimmedMessage = typeof message === "string" ? message.trim() : "";
  const image = formData.get("image");
  const imageFile = image instanceof File ? image : null;
  if (!trimmedMessage) {
    return { ok: false, error: "Enter a message before sending." };
  }
  if (image !== null && !imageFile) {
    return { ok: false, error: "Choose a valid image file." };
  }
  if (imageFile && !conversationId) {
    return { ok: false, error: "Images can only be added to a conversation." };
  }

  const jwt = await createUserJwt(conversationId ? { conversationId } : {});
  if (!jwt.token) {
    return { ok: false, error: jwt.error };
  }

  try {
    let body: Record<string, string> | FormData;
    if (imageFile) {
      body = new FormData();
      body.set("content", trimmedMessage);
      body.set("image", imageFile);
    } else {
      body = conversationId
        ? { content: trimmedMessage }
        : { message: trimmedMessage };
    }

    const result = conversationId
      ? await postToDjango("/model/continue/", jwt.token, body)
      : await postToDjango("/model/create/", jwt.token, body);

    if ("error" in result) {
      return { ok: false, error: result.error };
    }
    if (!result.reply) {
      return { ok: false, error: "Django returned an empty chat response." };
    }
    if (imageFile && typeof result.imageUrl !== "string") {
      return { ok: false, error: "Django did not return the uploaded image." };
    }
    if (!conversationId && !result.conversationId) {
      return {
        ok: false,
        error: "Django did not return the new conversation ID.",
      };
    }

    if (
      result.assistantMessage != null &&
      !isConversationMessage(result.assistantMessage)
    ) {
      return {
        ok: false,
        error: "Django returned an invalid assistant message.",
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
      ...(result.assistantMessage != null
        ? { assistantMessage: result.assistantMessage }
        : {}),
      ...(typeof result.imageUrl === "string"
        ? { imageUrl: result.imageUrl }
        : {}),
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
