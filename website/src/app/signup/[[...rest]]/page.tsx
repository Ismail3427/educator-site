import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "@/components/auth-shell";
import SignUpForm from "@/components/signup-form";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Start learning with Educator, your personal study companion.",
};

export default function SignUpPage() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading signup…</p>
        }
      >
        <SignUpForm />
      </Suspense>
    </AuthShell>
  );
}
