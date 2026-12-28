import type { Metadata } from "next";
import ChatInterface from "../../components/chat-interface";

export const metadata: Metadata = {
  title: "Start a conversation",
  description: "Start a new study conversation with Educator.",
};

export default function CreatePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          New conversation
        </p>
        <h1 className="mx-auto mt-3 max-w-xl text-balance font-serif text-[clamp(2rem,4.8vw,2.8rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground">
          Start a conversation
        </h1>
        <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground">
          Ask a study question or choose a prompt to begin. Educator will open
          your new conversation as soon as it starts.
        </p>
      </header>
      <ChatInterface />
    </main>
  );
}
