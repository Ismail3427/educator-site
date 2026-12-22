import { Suspense } from "react";
import Link from "next/link";
import ChatInterface from "../../../components/chat-interface";
import HomeActions from "../../../components/home-actions";
import { getConversationMessages } from "../../../actions/collection-actions";

async function ConversationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getConversationMessages(id);
  if (!result.ok || !result.messages) {
    return (
      <div className="collection-state collection-error" role="alert">
        <p>{result.error ?? "Unable to load this conversation."}</p>
        <div className="conversation-load-actions">
          <Link href="/signin">Sign in</Link>
          <Link href="/conversations">Back to conversations</Link>
        </div>
      </div>
    );
  }

  return (
    <ChatInterface
      conversationId={id}
      initialMessages={result.messages}
      key={id}
    />
  );
}

export default function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="chat">
      <Suspense fallback={<p className="chat-thinking">Loading conversation...</p>}>
        <ConversationContent params={params} />
      </Suspense>
      <HomeActions />
    </main>
  );
}
