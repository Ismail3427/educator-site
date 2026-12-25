"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { syncUserWithDjango } from "../actions/account-actions";
import { authClient } from "../lib/auth-client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export default function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileSyncPending, setProfileSyncPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    let accountCreated = profileSyncPending;

    try {
      if (!accountCreated) {
        const result = await authClient.signUp.email({ name, email, password });
        if (result.error || !result.data?.user) {
          setErrorMessage(
            result.error?.message ?? "Unable to create your account.",
          );
          return;
        }
        accountCreated = true;
        setProfileSyncPending(true);
      }

      const syncResult = await syncUserWithDjango();
      if (!syncResult.ok) {
        setErrorMessage(
          syncResult.error ??
            "Your account was created, but we couldn't sync your profile. Please try again.",
        );
        return;
      }

      setProfileSyncPending(false);
      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage(
        accountCreated
          ? "Your account was created, but we couldn't sync your profile. Please retry."
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full gap-0 py-0 shadow-[0_24px_60px_-38px_rgb(15_32_64_/_40%)] ring-border">
      <CardHeader className="gap-1.5 p-6 pb-0 sm:p-8 sm:pb-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
          Get started
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground">
          Create your account
        </h1>
        <CardDescription>
          Start learning with your personal study companion.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-6 sm:p-8 sm:pt-7">
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="signup-name">Name</FieldLabel>
              <Input
                autoComplete="name"
                className="h-10"
                id="signup-name"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-email">Email</FieldLabel>
              <Input
                autoComplete="email"
                className="h-10"
                id="signup-email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="signup-password">Password</FieldLabel>
              <Input
                autoComplete="new-password"
                className="h-10"
                id="signup-password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              <FieldDescription>Use at least 8 characters.</FieldDescription>
            </Field>

            {errorMessage ? (
              <Alert
                variant="destructive"
                className="border-destructive/25 bg-destructive/5"
              >
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              className="mt-1 w-full"
              disabled={isSubmitting}
              size="xl"
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Spinner data-icon="inline-start" />
                  {profileSyncPending
                    ? "Syncing profile…"
                    : "Creating account…"}
                </>
              ) : profileSyncPending ? (
                "Retry profile sync"
              ) : (
                "Create account"
              )}
            </Button>
          </FieldGroup>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            href="/signin"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
