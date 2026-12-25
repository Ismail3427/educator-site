"use client";

import ChatInterface from "./chat-interface";
import HomeActions from "./home-actions";
import HomeLoading from "./home-loading";
import LandingPage from "./landing-page";
import { authClient } from "../lib/auth-client";

function SignedInHome({ name }: { name: string }) {
  const firstName = name.trim().split(/\s+/)[0];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-10 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {firstName ? `Welcome back, ${firstName}` : "Your study space"}
        </p>
        <h1 className="mx-auto mt-3 max-w-xl text-balance text-[clamp(1.9rem,4.6vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-foreground">
          What are you curious about today?
        </h1>
        <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground">
          Ask a question, untangle an idea, or ask Educator to make a study
          guide, flashcards, or a quiz.
        </p>
      </header>
      <ChatInterface />
      <HomeActions />
    </main>
  );
}

export default function HomeExperience() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <HomeLoading />;
  }

  return session ? (
    <SignedInHome name={session.user.name} />
  ) : (
    <LandingPage />
  );
}
