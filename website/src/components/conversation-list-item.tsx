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
  return name && name !== "New Conversation"
    ? name
    : conversation.preview.trim() || name || "Untitled conversation";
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
  const preview = conversation.preview.trim();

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
      <li className="conversation-item">
        <div className="conversation-edit-row">
          <span className="conversation-card-icon" aria-hidden="true">
            <ConversationIcon />
          </span>
          <form className="conversation-rename-form" onSubmit={handleRename}>
            <label
              className="visually-hidden"
              htmlFor={`conversation-name-${conversation.id}`}
            >
              Conversation name
            </label>
            <input
              autoFocus
              className="conversation-rename-input"
              disabled={isSaving}
              id={`conversation-name-${conversation.id}`}
              maxLength={120}
              onChange={(event) => setDraftName(event.target.value)}
              value={draftName}
            />
            <div className="conversation-rename-actions">
              <button
                className="conversation-rename-cancel"
                disabled={isSaving}
                onClick={cancelRenaming}
                type="button"
              >
                Cancel
              </button>
              <button
                className="conversation-rename-save"
                disabled={isSaving || !draftName.trim()}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
            {error ? (
              <p className="conversation-rename-error" role="alert">
                {error}
              </p>
            ) : null}
          </form>
        </div>
      </li>
    );
  }

  return (
    <li className="conversation-item">
      <div className="conversation-item-row">
        <Link
          className="conversation-card"
          href={`/conversation/${encodeURIComponent(conversation.id)}`}
        >
          <span className="conversation-card-icon" aria-hidden="true">
            <ConversationIcon />
          </span>
          <span className="conversation-card-copy">
            <span className="conversation-card-title">{title}</span>
            <span className="conversation-card-subtitle">
              {preview ? "Recent message" : "Continue conversation"}
            </span>
          </span>
          <span className="conversation-card-arrow">
            <OpenArrowIcon />
          </span>
        </Link>
        <button
          aria-label={`Rename ${title}`}
          className="conversation-rename-button"
          onClick={startRenaming}
          type="button"
        >
          <RenameIcon />
        </button>
      </div>
    </li>
  );
}
