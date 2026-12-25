"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "../lib/auth-client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setErrorMessage(result.error.message ?? "Unable to sign in.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full gap-0 py-0 shadow-[0_24px_60px_-38px_rgb(18_45_35_/_40%)] ring-border">
      <CardHeader className="gap-1.5 p-6 pb-0 sm:p-8 sm:pb-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
          Welcome back
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-foreground">
          Sign in to Educator
        </h1>
        <CardDescription>Pick up where you left off.</CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-6 sm:p-8 sm:pt-7">
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="signin-email">Email</FieldLabel>
              <Input
                autoComplete="email"
                className="h-10"
                id="signin-email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="signin-password">Password</FieldLabel>
              <Input
                autoComplete="current-password"
                className="h-10"
                id="signin-password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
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
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </FieldGroup>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Educator?{" "}
          <Link
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            href="/signup"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
