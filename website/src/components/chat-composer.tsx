"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import EducatorMark from "./educator-mark";

function SendIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.3 9.9 16.7 3.5l-4.1 13-2.2-5.3-7.1-1.3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m10.4 11.2 3.1-3.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

type ChatComposerProps = {
  message: string;
  errorMessage: string;
  isSignedIn: boolean;
  isSessionPending: boolean;
  isSending: boolean;
  onMessageChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function ChatComposer({
  message,
  errorMessage,
  isSignedIn,
  isSessionPending,
  isSending,
  onMessageChange,
  onSubmit,
}: ChatComposerProps) {
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = messageInputRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [message]);

  return (
    <form className="composer" onSubmit={onSubmit}>
      <label className="visually-hidden" htmlFor="chat-message">
        Message Educator
      </label>
      <div className="message-input-row">
        <div className="composer-mark" aria-hidden="true">
          <EducatorMark />
        </div>
        <textarea
          disabled={!isSignedIn || isSessionPending || isSending}
          id="chat-message"
          name="message"
          onChange={(event) => onMessageChange(event.target.value)}
          placeholder={
            isSignedIn ? "Message Educator..." : "Sign in to message Educator..."
          }
          ref={messageInputRef}
          rows={1}
          value={message}
        />
      </div>
      <div className="composer-footer">
        <span className="composer-hint">
          {isSessionPending ? (
            "Checking your sign-in..."
          ) : isSignedIn ? (
            "Learn something new today"
          ) : (
            <>
              <Link href="/signin">Sign in</Link> to start chatting
            </>
          )}
        </span>
        <button
          aria-label="Send message"
          className="send-button"
          disabled={
            !isSignedIn || isSessionPending || isSending || !message.trim()
          }
          type="submit"
        >
          <SendIcon />
        </button>
      </div>
      {errorMessage ? (
        <p className="chat-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
