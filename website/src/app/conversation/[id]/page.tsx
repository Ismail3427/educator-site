import { Suspense } from "react";
import Link from "next/link";
import ChatInterface from "../../../components/chat-interface";
import HomeActions from "../../../components/home-actions";
import { getConversationMessages } from "../../../actions/collection-actions";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

async function ConversationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getConversationMessages(id);
  if (!result.ok || !result.messages) {
    return (
      <Card className="rounded-2xl border-border/70 bg-card/85 p-8 text-center shadow-sm" role="alert">
        <CardContent className="px-0">
          <p className="m-0 mb-[18px] text-xs leading-relaxed text-muted-foreground">
            {result.error ?? "Unable to load this conversation."}
          </p>
          <div className="flex justify-center gap-3">
            <Link className={buttonVariants({ variant: "link", className: "h-auto p-0 text-xs" })} href="/signin">
              Sign in
            </Link>
            <Link className={buttonVariants({ variant: "link", className: "h-auto p-0 text-xs" })} href="/conversations">
              Back to conversations
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <ChatInterface
      conversationId={id}
      initialMessages={result.messages}
      showSaveMessageButton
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
