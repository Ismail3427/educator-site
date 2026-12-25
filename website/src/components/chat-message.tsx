import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ConversationMessage } from "../lib/chat-types";
import FlashcardDeckView from "./flashcard-deck-view";
import MiniQuiz from "./mini-quiz";
import StudyGuideView from "./study-guide-view";

export default function ChatMessageView({
  message,
  showSaveButton = false,
}: {
  message: ConversationMessage;
  showSaveButton?: boolean;
}) {
  return (
    <div
      className={`group relative flex flex-col ${message.role === "user" ? "items-end" : "items-stretch"}`}
    >
      {message.role === "user" ? (
        <div className="max-w-[82%] break-words rounded-[17px] rounded-br-md bg-gradient-to-br from-[#487b57] to-[#37694a] px-[17px] py-[13px] text-[13px] leading-relaxed text-white shadow-lg">
          {message.content}
        </div>
      ) : (
        <Card className={`relative max-w-full gap-0 break-words rounded-[17px] rounded-bl-md border-border/70 bg-card/95 px-[17px] py-[13px] text-[13px] leading-relaxed text-card-foreground shadow-sm [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_p]:my-3 [&_ul]:my-3 [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:pl-6 [&_blockquote]:my-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[.9em] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_table]:my-3 [&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:p-2 [&_td]:border [&_td]:border-border ${showSaveButton ? "pr-12" : ""}`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
          {message.deck ? <FlashcardDeckView deck={message.deck} /> : null}
          {message.quiz ? <MiniQuiz quiz={message.quiz} /> : null}
          {message.guide ? <StudyGuideView guide={message.guide} /> : null}
          {showSaveButton ? (
            <Button
              variant="outline"
              size="icon"
              aria-label="Save this message"
              className="absolute right-2 top-2 z-10 size-8 rounded-lg border-border bg-card/95 p-0 text-muted-foreground opacity-0 shadow-sm transition hover:text-primary group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
              title="Save this message"
              type="button"
            >
              <BookmarkIcon className="size-[18px]" aria-hidden="true" />
            </Button>
          ) : null}
        </Card>
      )}
    </div>
  );
}
