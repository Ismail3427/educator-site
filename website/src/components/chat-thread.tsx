"use client";

import { useEffect, useRef } from "react";
import { Spinner } from "@/components/ui/spinner";
import type { ConversationMessage } from "../lib/chat-types";
import ChatMessageView from "./chat-message";
import EducatorMark from "./educator-mark";

const suggestions = [
  "Explain photosynthesis in simple terms",
  "Make flashcards for the French Revolution",
  "Quiz me on basic Spanish verbs",
  "What is compound interest?",
];

export default function ChatThread({
  messages,
  pendingMessage,
  isSending,
  showSaveButton = false,
  onSuggestion,
}: {
  messages: ConversationMessage[];
  pendingMessage: string;
  isSending: boolean;
  showSaveButton?: boolean;
  onSuggestion?: (suggestion: string) => void;
}) {
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) {
      return;
    }

    thread.scrollTo({
      top: thread.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [messages.length, pendingMessage, isSending]);

  if (messages.length === 0 && !pendingMessage) {
    if (!onSuggestion) {
      return null;
    }

    return (
      <div className="mb-6 flex flex-col items-center gap-4 py-2 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Or start with a prompt
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestion(suggestion)}
              className="rounded-full bg-card px-3.5 py-2 text-[13px] text-foreground/80 ring-1 ring-border transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={threadRef}
      className="mb-5 flex max-h-[min(58vh,660px)] flex-col gap-7 overflow-y-auto px-1 py-1"
      role="log"
      aria-live="polite"
    >
      {messages.map((message, index) => (
        <ChatMessageView
          key={`${message.role}-${index}`}
          message={message}
          showSaveButton={showSaveButton}
        />
      ))}
      {pendingMessage ? (
        <div className="flex justify-end">
          <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-primary-foreground">
            {pendingMessage}
          </p>
        </div>
      ) : null}
      {isSending ? (
        <div className="flex items-center gap-3">
          <EducatorMark className="size-7 rounded-lg text-xs" />
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner className="size-3.5" />
            Educator is thinking…
          </span>
        </div>
      ) : null}
    </div>
  );
}
