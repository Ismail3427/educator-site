"use client";

import { SignUp } from "@clerk/nextjs";

export default function SignUpForm() {
  return (
    <SignUp
      routing="path"
      path="/signup"
      signInUrl="/signin"
      forceRedirectUrl="/signup/complete"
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
