"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { renameConversation } from "../actions/collection-actions";
import type { ConversationSummary } from "../lib/chat-types";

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

function OpenArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4.5 11.5 11.5 4.5M5 4.5h6.5V11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RenameIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m12.8 4.2 3 3M4 16l3.7-.7L16.3 6.7a1.4 1.4 0 0 0-2-2l-8.6 8.6L5 17Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
        <div className="flex min-h-[76px] items-start gap-[13px] rounded-2xl border border-emerald-900/20 bg-white/90 p-3.5 shadow-md">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-[#e8f0f1] text-accent [&_svg]:size-[22px]" aria-hidden="true">
            <ConversationIcon />
          </span>
          <form className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-[9px] max-sm:grid-cols-1" onSubmit={handleRename}>
            <label
              className="sr-only"
              htmlFor={`conversation-name-${conversation.id}`}
            >
              Conversation name
            </label>
            <input
              autoFocus
              className="h-10 w-full min-w-0 rounded-[10px] border border-emerald-950/10 px-[11px] text-xs text-[#2f3d33] outline-none focus:border-accent/60 focus:ring-3 focus:ring-accent/10"
              disabled={isSaving}
              id={`conversation-name-${conversation.id}`}
              maxLength={120}
              onChange={(event) => setDraftName(event.target.value)}
              value={draftName}
            />
            <div className="flex items-center gap-[7px] max-sm:justify-end">
              <button
                className="min-h-[38px] rounded-[10px] border border-emerald-950/10 bg-white px-3 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30 disabled:cursor-not-allowed disabled:opacity-55"
                disabled={isSaving}
                onClick={cancelRenaming}
                type="button"
              >
                Cancel
              </button>
              <button
                className="min-h-[38px] rounded-[10px] border border-accent-strong bg-accent-strong px-3 text-[11px] font-semibold text-white hover:bg-[#244c32] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30 disabled:cursor-not-allowed disabled:opacity-55"
                disabled={isSaving || !draftName.trim()}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
            {error ? (
              <p className="col-span-full m-0 text-[11px] text-red-700" role="alert">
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
          className="flex min-h-[76px] min-w-0 flex-1 items-center gap-3.5 rounded-2xl border border-emerald-950/10 bg-white/80 px-4 py-3 text-inherit no-underline shadow-sm transition hover:-translate-y-px hover:border-emerald-900/25 hover:bg-white hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30 max-sm:px-3"
          href={`/conversation/${encodeURIComponent(conversation.id)}`}
        >
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[13px] bg-[#e8f0f1] text-accent [&_svg]:size-[22px]" aria-hidden="true">
            <ConversationIcon />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] font-semibold text-[#2f3d33]">{title}</span>
            <span className="text-[11px] text-slate-500">
              Continue conversation
            </span>
          </span>
          <span className="grid size-[30px] shrink-0 place-items-center rounded-[10px] border border-emerald-950/10 text-slate-500 [&_svg]:size-4">
            <OpenArrowIcon />
          </span>
        </Link>
        <button
          aria-label={`Rename ${title}`}
          className="grid size-[42px] shrink-0 place-items-center rounded-[13px] border border-emerald-950/10 bg-white/80 text-slate-500 transition hover:border-emerald-900/25 hover:bg-white hover:text-accent-strong focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/30 [&_svg]:size-[19px]"
          onClick={startRenaming}
          type="button"
        >
          <RenameIcon />
        </button>
      </div>
    </li>
  );
}
