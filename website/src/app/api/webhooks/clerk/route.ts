import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { WebhookEvent } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest): Promise<Response> {
  const clerkSigningSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET?.trim();
  const forwardSecret = process.env.DJANGO_WEBHOOK_FORWARD_SECRET?.trim();
  const djangoApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

  if (
    !clerkSigningSecret ||
    !djangoApiUrl ||
    !forwardSecret ||
    forwardSecret.length < 32
  ) {
    return new Response("Webhook forwarding is not configured.", { status: 503 });
  }

  let event: WebhookEvent;
  try {
    event = await verifyWebhook(request, {
      signingSecret: clerkSigningSecret,
    });
  } catch {
    return new Response("Invalid Clerk webhook signature.", { status: 400 });
  }

  let djangoResponse: Response;
  try {
    djangoResponse = await fetch(`${djangoApiUrl}/user/webhook/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${forwardSecret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not forward Clerk webhook to Django:", error);
    return new Response("Could not forward Clerk webhook.", { status: 502 });
  }

  if (!djangoResponse.ok) {
    console.error(
      `Django rejected the forwarded Clerk webhook (HTTP ${djangoResponse.status}).`,
    );
    return new Response("Django could not process the Clerk webhook.", {
      status: 502,
    });
  }

  return new Response(null, { status: 204 });
}
