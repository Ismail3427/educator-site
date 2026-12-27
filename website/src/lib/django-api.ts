import { SignJWT } from "jose";
import { connection } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

export type DjangoResponse = {
  message?: string;
  detail?: string;
  imageUrl?: string;
  reply?: string;
  conversationId?: string;
  assistantMessage?: unknown;
  name?: string;
  deck?: unknown;
  decks?: unknown;
  conversations?: unknown;
  messages?: unknown;
  quiz?: unknown;
  quizzes?: unknown;
  guide?: unknown;
  guides?: unknown;
};

export type DjangoResult = DjangoResponse | { error: string };

export async function createUserJwt(
  extraClaims: Record<string, string> = {},
  includeEmail = false,
): Promise<{ token?: string; error?: string }> {
  await connection();

  let userId: string | null;
  try {
    ({ userId } = await auth());
  } catch {
    return { error: "Unable to verify your Educator session." };
  }

  if (!userId) {
    return { error: "Please sign in before continuing." };
  }

  const jwtSecret = process.env.JWT_SECRET;
  const encodedSecret = new TextEncoder().encode(jwtSecret ?? "");
  if (encodedSecret.byteLength < 32) {
    return { error: "JWT_SECRET must be configured with at least 32 bytes." };
  }

  try {
    let useremail: string | undefined;
    if (includeEmail) {
      const user = await currentUser();
      useremail = user?.primaryEmailAddress?.emailAddress;
      if (!useremail) {
        return { error: "Your Clerk account needs a primary email address." };
      }
    }

    const claims = {
      ...extraClaims,
      userId,
      ...(useremail ? { useremail } : {}),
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

export async function postToDjango(
  path: string,
  token: string,
  body?: Record<string, string> | FormData,
): Promise<DjangoResult> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    return { error: "NEXT_PUBLIC_API_URL is not configured." };
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
    },
    ...(body
      ? { body: body instanceof FormData ? body : JSON.stringify(body) }
      : {}),
    cache: "no-store",
  });

  const result = (await response.json().catch(() => ({}))) as DjangoResponse;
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
