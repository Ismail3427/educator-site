"use client";

import { useEffect, useRef } from "react";
import type { ConversationMessage } from "../lib/chat-types";
import ChatMessageView from "./chat-message";
import EducatorMark from "./educator-mark";

export default function ChatThread({
  messages,
  pendingMessage,
  isSending,
  showSaveButton = false,
}: {
  messages: ConversationMessage[];
  pendingMessage: string;
  isSending: boolean;
  showSaveButton?: boolean;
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
    return (
      <div className="mx-auto mb-[29px] flex flex-col items-center gap-[15px] max-sm:mb-[23px]">
        <EducatorMark />
        <h1 className="m-0 text-center text-[clamp(24px,3.2vw,31px)] font-medium tracking-[-1.35px] text-[#24352a]">
          Message Educator
        </h1>
      </div>
    );
  }

  return (
    <div ref={threadRef} className="mb-[18px] flex max-h-[min(52vh,640px)] flex-col gap-3.5 overflow-y-auto px-[3px] py-[5px] pb-2" role="log" aria-live="polite">
      {messages.map((message, index) => (
        <ChatMessageView
          key={`${message.role}-${index}`}
          message={message}
          showSaveButton={showSaveButton}
        />
      ))}
      {pendingMessage ? (
        <p className="max-w-[82%] self-end rounded-[17px] rounded-br-md bg-gradient-to-br from-[#487b57] to-[#37694a] px-[17px] py-[13px] text-[13px] leading-relaxed text-white shadow-lg break-words">{pendingMessage}</p>
      ) : null}
      {isSending ? <p className="m-0 text-xs text-muted">Educator is thinking...</p> : null}
    </div>
  );
}
