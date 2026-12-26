"use server";

import { getStripeClient } from "@/lib/stripe";

type DonationCheckoutResult = {
  url?: string;
  error?: string;
};

export async function createStripeSession(
  amountInCents: number,
): Promise<DonationCheckoutResult> {
  if (
    !Number.isSafeInteger(amountInCents) ||
    amountInCents < 100 ||
    amountInCents > 99_999_999
  ) {
    return { error: "Choose a donation amount from $1 to $999,999.99." };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  let origin: string;
  try {
    const parsedAppUrl = new URL(appUrl);
    if (
      parsedAppUrl.protocol !== "http:" &&
      parsedAppUrl.protocol !== "https:"
    ) {
      return { error: "NEXT_PUBLIC_APP_URL must use HTTP or HTTPS." };
    }
    origin = parsedAppUrl.origin;
  } catch {
    return { error: "NEXT_PUBLIC_APP_URL is not a valid URL." };
  }

  try {
    const session = await getStripeClient().checkout.sessions.create({
      mode: "payment",
      submit_type: "donate",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amountInCents,
            product_data: {
              name: "Support Educator",
              description: "A one-time donation to support Educator.",
            },
          },
        },
      ],
      success_url: `${origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/donate`,
    });

    if (!session.url) {
      return {
        error: "Stripe did not return a checkout URL. Please try again.",
      };
    }

    return { url: session.url };
  } catch (error) {
    console.error("Stripe donation checkout creation failed:", error);
    return {
      error: "Unable to start Stripe Checkout. Please try again later.",
    };
  }
}
