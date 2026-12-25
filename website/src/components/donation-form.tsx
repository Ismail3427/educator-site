"use client";

import { useState } from "react";
import { ArrowRight, Heart, LockKeyhole } from "lucide-react";
import { createStripeSession } from "../actions/stripe-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const donationAmounts = [500, 1000, 2500];

function formatAmount(amountInCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amountInCents / 100);
}

export default function DonationForm() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleDonate() {
    const amountInCents =
      selectedAmount ?? Math.round(Number.parseFloat(customAmount) * 100);
    if (!Number.isSafeInteger(amountInCents) || amountInCents < 100) {
      setErrorMessage("Enter a donation of at least $1.00.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      const result = await createStripeSession(amountInCents);
      if (!result.url) {
        setErrorMessage(result.error ?? "Unable to start checkout.");
        return;
      }

      window.location.assign(result.url);
    } catch {
      setErrorMessage("Unable to start checkout. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-[470px] gap-0 overflow-hidden rounded-3xl border-border/70 bg-card/95 py-0 shadow-xl shadow-primary/5">
      <CardHeader className="border-b border-border/70 bg-gradient-to-br from-primary/5 to-transparent px-6 py-6 sm:px-8">
        <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Heart className="size-5" aria-hidden="true" />
        </span>
        <CardTitle className="text-2xl font-semibold tracking-tight">
          Support Educator
        </CardTitle>
        <CardDescription className="mt-1 leading-relaxed">
          Your one-time donation helps keep thoughtful learning tools available
          to everyone.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 py-6 sm:px-8">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void handleDonate();
          }}
        >
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-sm font-medium">
              Choose an amount
            </legend>
            <div className="grid grid-cols-4 gap-2">
              {donationAmounts.map((amount) => (
                <Button
                  aria-pressed={selectedAmount === amount}
                  className="h-10 rounded-xl"
                  key={amount}
                  onClick={() => {
                    setSelectedAmount(amount);
                    setErrorMessage("");
                  }}
                  type="button"
                  variant={selectedAmount === amount ? "default" : "outline"}
                >
                  {formatAmount(amount)}
                </Button>
              ))}
              <Button
                aria-pressed={selectedAmount === null}
                className="h-10 rounded-xl text-xs"
                onClick={() => {
                  setSelectedAmount(null);
                  setErrorMessage("");
                }}
                type="button"
                variant={selectedAmount === null ? "default" : "outline"}
              >
                Custom
              </Button>
            </div>
          </fieldset>

          {selectedAmount === null ? (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="custom-donation">
                Custom amount (USD)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  autoFocus
                  className="h-11 rounded-xl pl-8"
                  id="custom-donation"
                  inputMode="decimal"
                  max="999999.99"
                  min="1"
                  onChange={(event) => setCustomAmount(event.target.value)}
                  placeholder="10.00"
                  step="0.01"
                  type="number"
                  value={customAmount}
                />
              </div>
            </div>
          ) : null}

          {errorMessage ? (
            <p className="m-0 text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <Button
            className="h-11 rounded-xl text-sm font-semibold"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? "Opening secure checkout..."
              : "Continue to checkout"}
            {!isSubmitting ? <ArrowRight className="size-4" /> : null}
          </Button>

          <p className="m-0 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Secure, one-time payment powered by Stripe
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
