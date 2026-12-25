import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  PlusIcon,
  TriangleAlertIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import ChatInterface from "../../../components/chat-interface";
import HomeActions from "../../../components/home-actions";
import { getConversationMessages } from "../../../actions/collection-actions";

export const metadata: Metadata = {
  title: "Conversation",
  description: "Continue your study session with Educator.",
};

async function ConversationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getConversationMessages(id);
  if (!result.ok || !result.messages) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert
          variant="destructive"
          className="w-full rounded-xl border-destructive/25 bg-card p-4"
        >
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>We couldn&apos;t open this conversation</AlertTitle>
          <AlertDescription className="col-start-2 mt-1 text-destructive/90">
            <p>{result.error ?? "Unable to load this conversation."}</p>
          </AlertDescription>
        </Alert>
        <div className="flex flex-wrap gap-2">
          <Link
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "rounded-full bg-card",
            })}
            href="/signin"
          >
            Sign in
          </Link>
          <Link
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "rounded-full",
            })}
            href="/conversations"
          >
            Back to conversations
          </Link>
        </div>
      </div>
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
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "-ml-2.5 rounded-full text-muted-foreground",
          })}
          href="/conversations"
        >
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
          Conversations
        </Link>
        <Link
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "rounded-full bg-card",
          })}
          href="/"
        >
          <PlusIcon data-icon="inline-start" aria-hidden="true" />
          New chat
        </Link>
      </div>

      <Suspense
        fallback={
          <p
            className="flex items-center gap-2 py-4 text-sm text-muted-foreground"
            role="status"
          >
            <Spinner className="size-4" />
            Loading conversation…
          </p>
        }
      >
        <ConversationContent params={params} />
      </Suspense>
      <HomeActions />
    </main>
  );
}
