"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import EducatorMark from "./educator-mark";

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
    <form className="rounded-[20px] border border-emerald-950/15 bg-white/90 p-4 pb-[13px] shadow-[0_18px_48px_rgb(37_62_40_/_8%),0_2px_6px_rgb(37_62_40_/_3%),inset_0_1px_0_rgb(255_255_255_/_95%)] backdrop-blur-2xl transition focus-within:border-accent/40 focus-within:bg-white focus-within:shadow-[0_20px_52px_rgb(37_62_40_/_11%),0_0_0_4px_rgb(71_118_86_/_7%)] max-sm:rounded-[17px] max-sm:p-[13px]" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="chat-message">
        Message Educator
      </label>
      <div className="flex items-start gap-3">
        <div className="pt-[3px] [&>div]:size-8 [&>div]:rounded-[10px] [&>div]:shadow-none [&_svg]:size-[21px]" aria-hidden="true">
          <EducatorMark />
        </div>
        <Textarea
          className="min-h-10 max-h-[180px] w-full resize-none overflow-y-auto rounded-none border-0 bg-transparent px-0 py-1 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0"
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
      <Separator className="my-2 bg-border/70" />
      <div className="mt-2 flex items-center justify-between pl-11 max-sm:pl-0">
        <span className="text-[10px] text-slate-500">
          {isSessionPending ? (
            "Checking your sign-in..."
          ) : isSignedIn ? (
            "Learn something new today"
          ) : (
            <>
              <>
                <Link
                  className="font-semibold text-accent no-underline hover:underline"
                  href="/signin"
                >
                  Sign in
                </Link>{" "}
                to start chatting
              </>
            </>
          )}
        </span>
        <Button
          aria-label="Send message"
          className="size-[38px] rounded-[13px] bg-gradient-to-br from-[#528562] to-[#37694a] p-0 text-white shadow-md transition hover:-translate-y-0.5 hover:from-[#447753] hover:to-[#2d603f] hover:shadow-lg"
          size="icon"
          disabled={
            !isSignedIn || isSessionPending || isSending || !message.trim()
          }
          type="submit"
        >
          <PaperAirplaneIcon className="size-[19px]" />
        </Button>
      </div>
      {errorMessage ? (
        <p className="mt-2.5 text-xs leading-relaxed text-red-700" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
