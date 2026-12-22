import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ConversationMessage } from "../lib/chat-types";
import FlashcardDeckView from "./flashcard-deck-view";
import MiniQuiz from "./mini-quiz";

export default function ChatMessageView({
  message,
}: {
  message: ConversationMessage;
}) {
  if (message.role === "user") {
    return (
      <div className="max-w-[82%] self-end rounded-[17px] rounded-br-md bg-gradient-to-br from-[#487b57] to-[#37694a] px-[17px] py-[13px] text-[13px] leading-relaxed text-white shadow-lg break-words">
        {message.content}
      </div>
    );
  }

  return (
    <div className="max-w-full rounded-[17px] rounded-bl-md border border-emerald-950/10 bg-white/90 px-[17px] py-[13px] text-[13px] leading-relaxed text-slate-700 shadow-sm break-words [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_p]:my-3 [&_ul]:my-3 [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:pl-6 [&_blockquote]:my-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-100 [&_pre]:p-3 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[.9em] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_table]:my-3 [&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse [&_th]:border [&_th]:border-line [&_th]:p-2 [&_td]:border [&_td]:border-line [&_td]:p-2">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {message.content}
      </ReactMarkdown>
      {message.deck ? <FlashcardDeckView deck={message.deck} /> : null}
      {message.quiz ? <MiniQuiz quiz={message.quiz} /> : null}
    </div>
  );
}
