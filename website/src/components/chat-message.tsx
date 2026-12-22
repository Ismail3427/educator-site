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
    return <div className="chat-message user">{message.content}</div>;
  }

  return (
    <div className="chat-message assistant">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {message.content}
      </ReactMarkdown>
      {message.deck ? <FlashcardDeckView deck={message.deck} /> : null}
      {message.quiz ? <MiniQuiz quiz={message.quiz} /> : null}
    </div>
  );
}
