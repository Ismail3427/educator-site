import { Suspense } from "react";
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import { getConversations } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionPageHeader from "../../components/collection-page-header";
import ConversationList from "../../components/conversation-list";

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
          icon={<ChatBubbleLeftRightIcon />}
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
    <main className="mx-auto w-full max-w-[820px] flex-1 py-12 pb-16 max-sm:py-[34px] max-sm:pb-12">
      <CollectionPageHeader
        description="Pick up where you left off."
        title="Conversations"
      />

      <Suspense
        fallback={
          <p className="m-0 py-[18px] text-xs text-muted" role="status">
            Loading your conversations...
          </p>
        }
      >
        <ConversationsContent />
      </Suspense>
    </main>
  );
}
