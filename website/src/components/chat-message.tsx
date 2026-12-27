import { BookmarkIcon } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ConversationMessage } from "../lib/chat-types";
import EducatorMark from "./educator-mark";
import FlashcardDeckView from "./flashcard-deck-view";
import MarkdownContent from "./markdown-content";
import MiniQuiz from "./mini-quiz";
import StudyGuideView from "./study-guide-view";

export default function ChatMessageView({
  message,
  showSaveButton = false,
}: {
  message: ConversationMessage;
  showSaveButton?: boolean;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[85%] flex-col items-end gap-2">
          {message.imageUrl ? (
            <Image
              alt="Image attached to your message"
              className="max-h-72 w-auto max-w-full rounded-xl object-contain"
              height={288}
              src={message.imageUrl}
              unoptimized
              width={384}
            />
          ) : null}
          {message.content ? (
            <p className="whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-primary-foreground">
              {message.content}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3">
      <EducatorMark className="mt-1" />
      <div className="relative min-w-0 flex-1">
        <MarkdownContent>{message.content}</MarkdownContent>
        {message.deck ? <FlashcardDeckView deck={message.deck} /> : null}
        {message.quiz ? <MiniQuiz quiz={message.quiz} /> : null}
        {message.guide ? <StudyGuideView guide={message.guide} /> : null}
        {showSaveButton ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Save this message"
            title="Save this message"
            className={cn(
              "absolute -right-1 top-0 size-8 text-muted-foreground",
              "transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 md:focus-visible:opacity-100",
            )}
            type="button"
          >
            <BookmarkIcon aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
