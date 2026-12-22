"use server";

import { createUserJwt, postToDjango } from "../lib/django-api";
import type { ActionResult } from "../lib/action-result";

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
