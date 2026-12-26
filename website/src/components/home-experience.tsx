"use client";

import ChatInterface from "./chat-interface";
import HomeActions from "./home-actions";
import HomeLoading from "./home-loading";
import LandingPage from "./landing-page";
import { useUser } from "@clerk/nextjs";

function SignedInHome({ name }: { name: string }) {
  const firstName = name.trim().split(/\s+/)[0];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          {firstName ? `Welcome back, ${firstName}` : "Your study space"}
        </p>
        <h1 className="mx-auto mt-3 max-w-xl text-balance font-serif text-[clamp(2rem,4.8vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground">
          What are we <span className="marker-swipe">studying</span> today?
        </h1>
        <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground">
          Bring a homework question, work through a chapter that won&apos;t
          click, or ask Educator to build a study guide, flashcards, or a
          practice quiz.
        </p>
      </header>
      <ChatInterface />
      <HomeActions />
    </main>
  );
}

export default function HomeExperience() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return <HomeLoading />;
  }

  return user ? (
    <SignedInHome name={user.fullName || user.firstName || ""} />
  ) : (
    <LandingPage />
  );
}
