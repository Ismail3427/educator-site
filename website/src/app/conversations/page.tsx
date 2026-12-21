import { Suspense } from "react";
import Link from "next/link";
import { getConversations } from "../actions";
import ConversationList from "../../components/conversation-list";

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m9.5 3.5-5 4.5 5 4.5M5 8h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ConversationIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 6.5h14v10H9l-4 3v-13Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 10h7M8.5 13h4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

async function ConversationsContent() {
  const result = await getConversations();
  const conversations = result.conversations ?? [];

  return (
    <>
      {!result.ok ? (
        <div className="collection-state collection-error" role="alert">
          <p>{result.error ?? "Unable to load your conversations."}</p>
          <Link href="/signin">Sign in and try again</Link>
        </div>
      ) : conversations.length === 0 ? (
        <div className="collection-state collection-empty">
          <span className="collection-empty-icon" aria-hidden="true">
            <ConversationIcon />
          </span>
          <h2>No conversations yet</h2>
          <p>Your chats with Educator will appear here.</p>
          <Link className="collection-primary-link" href="/">
            Start a conversation
          </Link>
        </div>
      ) : (
        <ConversationList conversations={conversations} />
      )}
    </>
  );
}

export default function ConversationsPage() {
  return (
    <main className="collection-page">
      <Link className="collection-back-link" href="/">
        <BackArrowIcon />
        Back to chat
      </Link>

      <header className="collection-heading">
        <p className="collection-eyebrow">YOUR LEARNING SPACE</p>
        <h1>Conversations</h1>
        <p>Pick up where you left off.</p>
      </header>

      <Suspense
        fallback={
          <p className="collection-loading" role="status">
            Loading your conversations...
          </p>
        }
      >
        <ConversationsContent />
      </Suspense>
    </main>
  );
}
