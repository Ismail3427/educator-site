import { Suspense } from "react";
import { getConversations } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import ConversationList from "../../components/conversation-list";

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
        <CollectionErrorState
          message={result.error ?? "Unable to load your conversations."}
        />
      ) : conversations.length === 0 ? (
        <CollectionEmptyState
          actionLabel="Start a conversation"
          description="Your chats with Educator will appear here."
          icon={<ConversationIcon />}
          title="No conversations yet"
        />
      ) : (
        <ConversationList conversations={conversations} />
      )}
    </>
  );
}

export default function ConversationsPage() {
  return (
    <main className="collection-page">
      <CollectionPageHeader
        description="Pick up where you left off."
        title="Conversations"
      />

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
