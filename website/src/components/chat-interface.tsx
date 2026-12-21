"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sendChatMessage } from "../app/actions";
import type { Flashcard, FlashcardDeck } from "../lib/chat-types";
import { authClient } from "../lib/auth-client";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  deck?: FlashcardDeck;
};

type ChatInterfaceProps = {
  conversationId?: string;
};

const EMPTY_MESSAGES: ChatMessage[] = [];
const CONVERSATION_UPDATED_EVENT = "educator-conversation-updated";
const messageSnapshots = new Map<
  string,
  { serialized: string | null; messages: ChatMessage[] }
>();

function isChatMessageList(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.every(
      (message) =>
        message !== null &&
        typeof message === "object" &&
        "role" in message &&
        (message.role === "user" || message.role === "assistant") &&
        "content" in message &&
        typeof message.content === "string" &&
        (!("deck" in message) || isFlashcardDeck(message.deck)),
    )
  );
}

function isFlashcardDeck(value: unknown): value is FlashcardDeck {
  return (
    value !== null &&
    typeof value === "object" &&
    "deck_id" in value &&
    typeof value.deck_id === "string" &&
    "topic" in value &&
    typeof value.topic === "string" &&
    "cards" in value &&
    Array.isArray(value.cards) &&
    value.cards.every(
      (card) =>
        card !== null &&
        typeof card === "object" &&
        "id" in card &&
        typeof card.id === "string" &&
        "front" in card &&
        typeof card.front === "string" &&
        "back" in card &&
        typeof card.back === "string",
    )
  );
}

function FlashcardView({
  card,
  index,
}: {
  card: Flashcard;
  index: number;
}) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <button
      className="flashcard"
      type="button"
      aria-pressed={showAnswer}
      aria-label={`${showAnswer ? "Show question" : "Reveal answer"} for card ${index + 1}`}
      onClick={() => setShowAnswer((current) => !current)}
    >
      <span className="flashcard-face">{showAnswer ? "ANSWER" : "QUESTION"}</span>
      <span className="flashcard-content">
        {showAnswer ? card.back : card.front}
      </span>
      <span className="flashcard-hint">
        {showAnswer ? "Click to see question" : "Click to reveal answer"}
      </span>
    </button>
  );
}

function FlashcardDeckView({ deck }: { deck: FlashcardDeck }) {
  if (!deck.cards.length) {
    return null;
  }

  return (
    <section className="flashcard-deck" aria-label={`Flashcards: ${deck.topic}`}>
      <div className="flashcard-deck-header">
        <div>
          <span className="flashcard-deck-label">FLASHCARDS</span>
          <h3>{deck.topic}</h3>
        </div>
        <span className="flashcard-count">{deck.cards.length} cards</span>
      </div>
      <div className="flashcard-grid">
        {deck.cards.map((card, index) => (
          <FlashcardView card={card} index={index} key={card.id} />
        ))}
      </div>
    </section>
  );
}

function getStoredMessages(conversationId?: string): ChatMessage[] {
  if (!conversationId || typeof window === "undefined") {
    return EMPTY_MESSAGES;
  }

  const storageKey = `educator-conversation:${conversationId}`;
  const serialized = sessionStorage.getItem(storageKey);
  const snapshot = messageSnapshots.get(conversationId);
  if (snapshot?.serialized === serialized) {
    return snapshot.messages;
  }
  if (!serialized) {
    messageSnapshots.set(conversationId, {
      serialized: null,
      messages: EMPTY_MESSAGES,
    });
    return EMPTY_MESSAGES;
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (isChatMessageList(parsed)) {
      messageSnapshots.set(conversationId, {
        serialized,
        messages: parsed,
      });
      return parsed;
    }
  } catch {
    sessionStorage.removeItem(storageKey);
  }

  sessionStorage.removeItem(storageKey);
  messageSnapshots.set(conversationId, {
    serialized: null,
    messages: EMPTY_MESSAGES,
  });
  return EMPTY_MESSAGES;
}

function subscribeToMessages(
  conversationId: string | undefined,
  onStoreChange: () => void,
) {
  if (!conversationId) {
    return () => {};
  }

  const storageKey = `educator-conversation:${conversationId}`;
  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CONVERSATION_UPDATED_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CONVERSATION_UPDATED_EVENT, onStoreChange);
  };
}

function saveMessages(conversationId: string, messages: ChatMessage[]) {
  const serialized = JSON.stringify(messages);
  sessionStorage.setItem(`educator-conversation:${conversationId}`, serialized);
  messageSnapshots.set(conversationId, { serialized, messages });
  window.dispatchEvent(new Event(CONVERSATION_UPDATED_EVENT));
}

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

function LearningMark() {
  return (
    <div className="chat-empty-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M24 5.5 28.8 19.2 42.5 24l-13.7 4.8L24 42.5l-4.8-13.7L5.5 24l13.7-4.8L24 5.5Z"
          fill="currentColor"
        />
        <circle cx="39" cy="9" r="3" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function ChatInterface({
  conversationId: initialConversationId,
}: ChatInterfaceProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [message, setMessage] = useState("");
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      subscribeToMessages(conversationId, onStoreChange),
    [conversationId],
  );
  const getSnapshot = useCallback(
    () => getStoredMessages(conversationId),
    [conversationId],
  );
  const messages = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY_MESSAGES,
  );

  useEffect(() => {
    const textarea = messageInputRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [message]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!session || !content || isSending) {
      return;
    }

    setMessage("");
    setErrorMessage("");
    setPendingMessage(content);
    setIsSending(true);

    try {
      const result = await sendChatMessage(content, conversationId);
      if (!result.ok || !result.reply) {
        setMessage(content);
        setPendingMessage("");
        setErrorMessage(result.error ?? "Unable to send your message.");
        return;
      }

      const assistantReply = result.reply;
      const updatedMessages: ChatMessage[] = [
        ...messages,
        { role: "user", content },
        {
          role: "assistant",
          content: assistantReply,
          ...(result.deck ? { deck: result.deck } : {}),
        },
      ];

      if (!conversationId && result.conversationId) {
        saveMessages(result.conversationId, updatedMessages);
        setConversationId(result.conversationId);
        router.push(`/conversation/${result.conversationId}`);
      } else if (conversationId) {
        saveMessages(conversationId, updatedMessages);
      }
      setPendingMessage("");
    } catch {
      setMessage(content);
      setPendingMessage("");
      setErrorMessage("The chat service is unavailable. Please try again.");
    } finally {
      setIsSending(false);
    }
  }
  return (
    <section className="chat-conversation" aria-label="Chat with Educator">
      {messages.length === 0 && !pendingMessage ? (
        <div className="chat-empty-state">
          <LearningMark />
          <h1>Message Educator</h1>
        </div>
      ) : null}
      {messages.length > 0 ? (
        <div className="chat-thread" role="log" aria-live="polite">
          {messages.map((chatMessage, index) => (
            <div className={`chat-message ${chatMessage.role}`} key={index}>
              {chatMessage.role === "assistant" ? (
                <>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {chatMessage.content}
                  </ReactMarkdown>
                  {chatMessage.deck ? (
                    <FlashcardDeckView deck={chatMessage.deck} />
                  ) : null}
                </>
              ) : (
                chatMessage.content
              )}
            </div>
          ))}
          {pendingMessage ? (
            <p className="chat-message user pending">{pendingMessage}</p>
          ) : null}
          {isSending ? (
            <p className="chat-thinking">Educator is thinking...</p>
          ) : null}
        </div>
      ) : pendingMessage ? (
        <div className="chat-thread" role="log" aria-live="polite">
          <p className="chat-message user pending">{pendingMessage}</p>
          <p className="chat-thinking">Educator is thinking...</p>
        </div>
      ) : null}
      <form className="composer" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="chat-message">
          Message Educator
        </label>
        <div className="message-input-row">
          <div className="composer-mark" aria-hidden="true">
            <LearningMark />
          </div>
          <textarea
            disabled={!session || isPending || isSending}
            id="chat-message"
            name="message"
            ref={messageInputRef}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={
              session ? "Message Educator..." : "Sign in to message Educator..."
            }
            rows={1}
            value={message}
          />
        </div>
        <div className="composer-footer">
          <span className="composer-hint">
            {isPending ? (
              "Checking your sign-in..."
            ) : session ? (
              "Learn something new today"
            ) : (
              <>
                <Link href="/signin">Sign in</Link> to start chatting
              </>
            )}
          </span>
          <button
            className="send-button"
            disabled={!session || isPending || isSending || !message.trim()}
            type="submit"
            aria-label="Send message"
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
    </section>
  );
}
