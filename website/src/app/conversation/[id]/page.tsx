import { Suspense } from "react";
import ChatInterface from "../../../components/chat-interface";
import HomeActions from "../../../components/home-actions";

async function ConversationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatInterface conversationId={id} />;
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
