"use client";

import ChatInterface from "./chat-interface";
import HomeActions from "./home-actions";
import HomeLoading from "./home-loading";
import LandingPage from "./landing-page";
import { authClient } from "../lib/auth-client";

function SignedInHome() {
  return (
    <main className="mx-auto my-auto w-full max-w-[820px] py-[52px] pb-[42px] max-sm:py-[34px] max-sm:pb-[30px]">
      <div className="mx-auto mb-8 mt-5 max-w-[700px] text-center max-sm:mb-[27px] max-sm:mt-[18px]">
        <p className="mb-4 inline-flex items-center gap-[9px] text-[10px] font-bold tracking-[1.8px] text-accent-strong">
          <span className="size-[7px] rounded-full bg-accent shadow-[0_0_0_4px_rgb(52_123_114_/_12%)]" aria-hidden="true" /> YOUR PERSONAL LEARNING SPACE
        </p>
        <h1 className="mx-auto my-0 max-w-[620px] text-[clamp(34px,5.6vw,58px)] font-semibold leading-[1.08] tracking-[-2.8px] text-foreground [text-wrap:balance] max-sm:tracking-[-1.8px]">
          Curiosity, meet your study partner.
        </h1>
        <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-[1.65] text-muted [text-wrap:pretty] max-sm:mt-3 max-sm:max-w-[360px] max-sm:text-sm">
          Ask a question, untangle a tricky idea, or turn what you know into a plan.
        </p>
      </div>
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

  return session ? <SignedInHome /> : <LandingPage />;
}
