import { UserProfile } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your Educator account and security settings.",
};

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
      <h1 className="mb-6 font-serif text-3xl font-semibold tracking-tight text-foreground">
        Account
      </h1>
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">
            Loading account settings…
          </p>
        }
      >
        <UserProfile routing="path" path="/account" />
      </Suspense>
    </main>
  );
}
