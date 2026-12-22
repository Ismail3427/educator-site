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
      <div className="rounded-[18px] border border-emerald-950/10 bg-white/75 p-8 text-center text-red-800" role="alert">
        <p className="m-0 mb-[18px] text-xs leading-relaxed text-muted">{result.error ?? "Unable to load this conversation."}</p>
        <div className="flex justify-center gap-[18px]">
          <Link className="text-xs font-semibold text-accent-strong underline" href="/signin">Sign in</Link>
          <Link className="text-xs font-semibold text-accent-strong underline" href="/conversations">Back to conversations</Link>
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
    <main className="mx-auto my-auto w-full max-w-[820px] py-[52px] pb-[42px] max-sm:py-[34px] max-sm:pb-[30px]">
      <Suspense fallback={<p className="m-0 text-xs text-muted">Loading conversation...</p>}>
        <ConversationContent params={params} />
      </Suspense>
      <HomeActions />
    </main>
  );
}
