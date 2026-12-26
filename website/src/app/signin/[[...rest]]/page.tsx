import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "@/components/auth-shell";
import SignInForm from "@/components/signin-form";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to your Educator account and pick up where you left off.",
};

export default function SignInPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading sign in…</p>
        }
      >
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
