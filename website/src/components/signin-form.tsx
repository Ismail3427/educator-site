"use client";

import { SignIn } from "@clerk/nextjs";

export default function SignInForm() {
  return (
    <SignIn
      routing="path"
      path="/signin"
      signUpUrl="/signup"
      forceRedirectUrl="/"
      signUpForceRedirectUrl="/signup/complete"
      appearance={{
        elements: {
          rootBox: "w-full",
          cardBox: "w-full",
          card: "rounded-2xl border border-border/70 bg-card shadow-xl shadow-primary/5",
        },
      }}
    />
  );
}
