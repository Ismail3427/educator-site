"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowUpRightIcon,
  MessagesSquareIcon,
  PencilIcon,
} from "lucide-react";
import { renameConversation } from "../actions/collection-actions";
import type { ConversationSummary } from "../lib/chat-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

function getConversationTitle(conversation: ConversationSummary) {
  const name = conversation.name.trim();
  return name || "Untitled conversation";
}

export default function ConversationListItem({
  conversation: initialConversation,
  isEditing,
  onCancelRenaming,
  onStartRenaming,
}: {
  conversation: ConversationSummary;
  isEditing: boolean;
  onCancelRenaming: () => void;
  onStartRenaming: () => void;
}) {
  const [conversation, setConversation] = useState(initialConversation);
  const [draftName, setDraftName] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const title = getConversationTitle(conversation);

  function startRenaming() {
    onStartRenaming();
    setDraftName(title);
    setError("");
  }

  function cancelRenaming() {
    onCancelRenaming();
    setDraftName("");
    setError("");
  }

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    const name = draftName.trim();
    if (!name || name.length > 120) {
      setError("Enter a name between 1 and 120 characters.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      const result = await renameConversation(conversation.id, name);
      if (!result.ok || !result.name) {
        setError(result.error ?? "Unable to rename this conversation.");
        return;
      }

      const renamedName = result.name;
      setConversation((current) => ({ ...current, name: renamedName }));
      cancelRenaming();
    } catch {
      setError("The conversations service is unavailable. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isEditing) {
    return (
      <li>
        <div className="flex items-start gap-3 rounded-xl bg-card p-3.5 ring-1 ring-primary/30">
          <span
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
            aria-hidden="true"
          >
            <MessagesSquareIcon className="size-4" />
          </span>
          <form
            className="flex min-w-0 flex-1 flex-col gap-2.5"
            onSubmit={handleRename}
          >
            <label
              className="sr-only"
              htmlFor={`conversation-name-${conversation.id}`}
            >
              Conversation name
            </label>
            <Input
              autoFocus
              className="h-10 w-full min-w-0"
              disabled={isSaving}
              id={`conversation-name-${conversation.id}`}
              maxLength={120}
              onChange={(event) => setDraftName(event.target.value)}
              value={draftName}
            />
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full"
                disabled={isSaving}
                onClick={cancelRenaming}
                type="button"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="rounded-full px-3.5"
                disabled={isSaving || !draftName.trim()}
                type="submit"
              >
                {isSaving ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    Saving…
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
            {error ? (
              <p className="text-xs text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </form>
        </div>
      </li>
    );
  }

  return (
    <li>
      <div className="flex items-center gap-2">
        <Link
          className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-card px-4 py-3.5 outline-none ring-1 ring-border transition hover:shadow-sm hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring"
          href={`/conversation/${encodeURIComponent(conversation.id)}`}
        >
          <span
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"
            aria-hidden="true"
          >
            <MessagesSquareIcon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium text-foreground">
              {title}
            </span>
            <span className="text-[13px] text-muted-foreground">
              Continue conversation
            </span>
          </span>
          <span
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition group-hover:bg-secondary group-hover:text-foreground"
            aria-hidden="true"
          >
            <ArrowUpRightIcon className="size-4" />
          </span>
        </Link>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Rename ${title}`}
          className="size-10 shrink-0 rounded-xl bg-card text-muted-foreground hover:text-foreground"
          onClick={startRenaming}
          type="button"
        >
          <PencilIcon aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
