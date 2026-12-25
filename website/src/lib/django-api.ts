import { headers } from "next/headers";
import { SignJWT } from "jose";
import { auth } from "./auth";

export type DjangoResponse = {
  message?: string;
  detail?: string;
  reply?: string;
  conversationId?: string;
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

export async function postToDjango(
  path: string,
  token: string,
  body?: Record<string, string>,
): Promise<DjangoResult> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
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
