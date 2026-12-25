"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "../lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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
    <Card className="w-full max-w-[420px] gap-0 rounded-[22px] border-border/70 bg-card/95 p-0 shadow-xl backdrop-blur-2xl">
      <CardContent className="p-[38px] max-sm:px-[23px] max-sm:py-[29px]">
      <p className="mb-2.5 text-[10px] font-bold tracking-[1.5px] text-accent">WELCOME BACK</p>
      <h1 className="m-0 text-[27px] font-semibold tracking-[-1px]">Sign in to Educator</h1>
      <p className="mb-[27px] mt-2.5 text-sm leading-relaxed text-muted">Pick up where you left off.</p>
      <form className="flex flex-col" onSubmit={handleSubmit}>
        <label className="mb-[7px] text-xs font-semibold text-slate-700" htmlFor="signin-email">Email</label>
        <Input
          className="mb-[18px] h-11 w-full rounded-[11px] border border-emerald-950/10 bg-white px-3 text-sm text-foreground outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
          autoComplete="email"
          id="signin-email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label className="mb-[7px] text-xs font-semibold text-slate-700" htmlFor="signin-password">Password</label>
        <Input
          className="mb-[18px] h-11 w-full rounded-[11px] border border-emerald-950/10 bg-white px-3 text-sm text-foreground outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
          autoComplete="current-password"
          id="signin-password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {errorMessage ? (
          <p className="mb-[15px] text-[13px] leading-relaxed text-red-700" role="alert">
            {errorMessage}
          </p>
        ) : null}
        <Button className="mt-1 min-h-[45px] rounded-[11px] bg-gradient-to-br from-[#528562] to-[#37694a] text-sm font-semibold text-white transition hover:from-[#447753] hover:to-[#2d603f] disabled:cursor-wait disabled:opacity-70" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <p className="mt-[22px] text-center text-[13px] text-muted">
        New to Educator? <Link href="/signup">Create an account</Link>
      </p>
      </CardContent>
    </Card>
  );
}
