"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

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
    textarea.style.height = `${Math.min(textarea.scrollHeight, 176)}px`;
  }, [message]);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    // Enter confirms a CJK IME composition instead of submitting the message.
    if (
      event.nativeEvent.isComposing ||
      (event.nativeEvent as unknown as { keyCode?: number }).keyCode === 229
    ) {
      return;
    }

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  const isDisabled = !isSignedIn || isSessionPending || isSending;

  return (
    <form
      className="rounded-2xl bg-card p-2 shadow-[0_16px_40px_-24px_rgb(18_45_35_/_30%)] ring-1 ring-border transition focus-within:ring-2 focus-within:ring-ring/30"
      onSubmit={onSubmit}
    >
      <label className="sr-only" htmlFor="chat-message">
        Message Educator
      </label>
      <InputGroup className="rounded-xl border-0 bg-transparent">
        <InputGroupTextarea
          className="max-h-44 min-h-12 px-3 py-3 text-[15px] leading-relaxed"
          disabled={isDisabled}
          id="chat-message"
          name="message"
          onChange={(event) => onMessageChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isSignedIn ? "Ask Educator anything…" : "Sign in to message Educator"
          }
          ref={messageInputRef}
          rows={1}
          value={message}
        />
        <InputGroupAddon
          align="block-end"
          className="justify-between gap-3 border-t border-border/70 px-2 pb-1 pt-2"
        >
          <span className="pl-1 text-xs text-muted-foreground">
            {isSessionPending ? (
              "Checking your sign-in…"
            ) : isSignedIn ? (
              <>
                <span className="hidden sm:inline">
                  Enter to send · Shift + Enter for a new line
                </span>
                <span className="sm:hidden">Enter to send</span>
              </>
            ) : (
              <>
                <Link
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  href="/signin"
                >
                  Sign in
                </Link>{" "}
                to start a conversation
              </>
            )}
          </span>
          <Button
            aria-label="Send message"
            className="size-9 rounded-full"
            disabled={isDisabled || !message.trim()}
            size="icon"
            type="submit"
          >
            {isSending ? (
              <Spinner className="size-4" />
            ) : (
              <ArrowUpIcon aria-hidden="true" />
            )}
          </Button>
        </InputGroupAddon>
      </InputGroup>
      {errorMessage ? (
        <p
          className="px-2.5 pb-1 pt-2 text-xs leading-relaxed text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
