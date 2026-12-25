import { BookmarkIcon } from "lucide-react";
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
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-primary-foreground">
          {message.content}
        </p>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3">
      <EducatorMark className="mt-0.5 size-7 rounded-lg text-xs" />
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
