"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import { sendChatMessage } from "../actions/chat-actions";
import {
  EMPTY_MESSAGES,
  getStoredMessages,
  mergeStoredAttachments,
  saveMessages,
  subscribeToMessages,
} from "../lib/chat-message-storage";
import type { ConversationMessage } from "../lib/chat-types";
import ChatComposer from "./chat-composer";
import ChatThread from "./chat-thread";

type ChatInterfaceProps = {
  conversationId?: string;
  initialMessages?: ConversationMessage[];
  showSaveMessageButton?: boolean;
};

export default function ChatInterface({
  conversationId: initialConversationId,
  initialMessages = EMPTY_MESSAGES,
  showSaveMessageButton = false,
}: ChatInterfaceProps) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");
  const hasLocalUpdates = useRef(false);
  const hydratedMessages = useMemo(() => {
    const cachedMessages = getStoredMessages(initialConversationId);
    return initialMessages.length > 0
      ? mergeStoredAttachments(initialMessages, cachedMessages)
      : cachedMessages;
  }, [initialConversationId, initialMessages]);
  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      subscribeToMessages(conversationId, onStoreChange),
    [conversationId],
  );
  const getSnapshot = useCallback(() => {
    const cachedMessages = getStoredMessages(conversationId);
    if (hasLocalUpdates.current && cachedMessages.length > 0) {
      return cachedMessages;
    }

    return conversationId ? hydratedMessages : cachedMessages;
  }, [conversationId, hydratedMessages]);
  const messages = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => initialMessages,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!isSignedIn || !content || isSending) {
      return;
    }

    setMessage("");
    setErrorMessage("");
    setPendingMessage(content);
    setIsSending(true);

    try {
      const formData = new FormData();
      formData.set("message", content);
      if (imageFile) {
        formData.set("image", imageFile);
      }
      const result = await sendChatMessage(formData, conversationId);
      if (!result.ok || !result.reply) {
        setMessage(content);
        setPendingMessage("");
        setErrorMessage(result.error ?? "Unable to send your message.");
        return;
      }

      const assistantReply = result.reply;
      const assistantMessage: ConversationMessage =
        result.assistantMessage ?? {
          role: "assistant",
          content: assistantReply,
          ...(result.deck ? { deck: result.deck } : {}),
          ...(result.quiz ? { quiz: result.quiz } : {}),
          ...(result.guide ? { guide: result.guide } : {}),
        };
      const updatedMessages: ConversationMessage[] = [
        ...messages,
        {
          role: "user",
          content,
          ...(result.imageUrl ? { imageUrl: result.imageUrl } : {}),
        },
        assistantMessage,
      ];

      if (!conversationId && result.conversationId) {
        hasLocalUpdates.current = true;
        saveMessages(result.conversationId, updatedMessages);
        setConversationId(result.conversationId);
        router.push(`/conversation/${result.conversationId}`);
      } else if (conversationId) {
        hasLocalUpdates.current = true;
        saveMessages(conversationId, updatedMessages);
      }
      setImageFile(null);
      setPendingMessage("");
    } catch {
      setMessage(content);
      setPendingMessage("");
      window.location.reload();
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="w-full" aria-label="Chat with Educator">
      <ChatThread
        isSending={isSending}
        messages={messages}
        pendingMessage={pendingMessage}
        showSaveButton={showSaveMessageButton}
        onSuggestion={setMessage}
      />
      <ChatComposer
        errorMessage={errorMessage}
        isSending={isSending}
        allowImageUpload={Boolean(initialConversationId)}
        imageFile={imageFile}
        isSessionPending={!isLoaded}
        isSignedIn={Boolean(isSignedIn)}
        message={message}
        onMessageChange={setMessage}
        onImageChange={setImageFile}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
