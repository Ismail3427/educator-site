"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowUpRightIcon,
  ChatBubbleLeftRightIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { renameConversation } from "../actions/collection-actions";
import type { ConversationSummary } from "../lib/chat-types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getConversationTitle(conversation: ConversationSummary) {
  const name = conversation.name.trim();
  return name;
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
        <Card className="flex min-h-[76px] flex-row items-start gap-[13px] rounded-2xl border-primary/20 bg-card/95 p-3.5 shadow-md">
          <Avatar className="size-[42px] rounded-[13px]">
            <AvatarFallback className="rounded-[13px] bg-accent/10 text-accent-strong">
              <ChatBubbleLeftRightIcon className="size-[22px]" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
          <form className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-[9px] max-sm:grid-cols-1" onSubmit={handleRename}>
            <label
              className="sr-only"
              htmlFor={`conversation-name-${conversation.id}`}
            >
              Conversation name
            </label>
            <Input
              autoFocus
              className="h-10 w-full min-w-0 rounded-[10px] px-[11px] text-xs"
              disabled={isSaving}
              id={`conversation-name-${conversation.id}`}
              maxLength={120}
              onChange={(event) => setDraftName(event.target.value)}
              value={draftName}
            />
            <div className="flex items-center gap-[7px] max-sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                className="h-[38px] rounded-[10px] text-[11px]"
                disabled={isSaving}
                onClick={cancelRenaming}
                type="button"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="h-[38px] rounded-[10px] text-[11px]"
                disabled={isSaving || !draftName.trim()}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save"}
            </Button>
            </div>
            {error ? (
              <p className="col-span-full m-0 text-[11px] text-red-700" role="alert">
                {error}
              </p>
            ) : null}
          </form>
        </Card>
      </li>
    );
  }

  return (
    <li>
      <div className="flex items-center gap-2">
        <Card className="min-w-0 flex-1 rounded-2xl border-border/70 bg-card/80 p-0 shadow-sm transition hover:-translate-y-px hover:bg-card hover:shadow-md">
        <Link
          className="flex min-h-[76px] w-full items-center gap-3.5 px-4 py-3 text-inherit no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30 max-sm:px-3"
          href={`/conversation/${encodeURIComponent(conversation.id)}`}
        >
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-accent/10 text-accent-strong" aria-hidden="true">
            <ChatBubbleLeftRightIcon className="size-[22px]" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2f3d33]">{title}</span>
            <span className="text-[11px] text-slate-500">
              Continue conversation
            </span>
          </span>
          <span className="grid size-[30px] shrink-0 place-items-center rounded-[10px] border border-border text-muted-foreground">
            <ArrowUpRightIcon className="size-4" />
          </span>
        </Link>
        </Card>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Rename ${title}`}
          className="size-[42px] shrink-0 rounded-[13px] bg-card/80 text-muted-foreground hover:text-accent-strong"
          onClick={startRenaming}
          type="button"
        >
          <PencilSquareIcon className="size-[19px]" />
        </Button>
      </div>
    </li>
  );
}
