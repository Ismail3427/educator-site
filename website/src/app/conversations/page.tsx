import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesSquareIcon } from "lucide-react";
import { getConversations } from "../../actions/collection-actions";
import CollectionEmptyState from "../../components/collection-empty-state";
import CollectionErrorState from "../../components/collection-error-state";
import CollectionLoading from "../../components/collection-loading";
import CollectionPageHeader from "../../components/collection-page-header";
import ConversationList from "../../components/conversation-list";

export const metadata: Metadata = {
  title: "Conversations",
  description: "Pick up where you left off with Educator.",
};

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
          icon={<MessagesSquareIcon />}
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
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
      <CollectionPageHeader
        description="Pick up where you left off."
        title="Conversations"
      />
      <div className="mt-8">
        <Suspense
          fallback={<CollectionLoading label="Loading your conversations" />}
        >
          <ConversationsContent />
        </Suspense>
      </div>
    </main>
  );
}
