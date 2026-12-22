import type { ConversationMessage } from "../lib/chat-types";
import ChatMessageView from "./chat-message";
import EducatorMark from "./educator-mark";

export default function ChatThread({
  messages,
  pendingMessage,
  isSending,
}: {
  messages: ConversationMessage[];
  pendingMessage: string;
  isSending: boolean;
}) {
  if (messages.length === 0 && !pendingMessage) {
    return (
      <div className="chat-empty-state">
        <EducatorMark />
        <h1>Message Educator</h1>
      </div>
    );
  }

  return (
    <div className="chat-thread" role="log" aria-live="polite">
      {messages.map((message, index) => (
        <ChatMessageView key={`${message.role}-${index}`} message={message} />
      ))}
      {pendingMessage ? (
        <p className="chat-message user pending">{pendingMessage}</p>
      ) : null}
      {isSending ? <p className="chat-thinking">Educator is thinking...</p> : null}
    </div>
  );
}
