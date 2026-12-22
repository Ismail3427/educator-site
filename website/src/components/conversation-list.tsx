"use client";

import { useState } from "react";
import type { ConversationSummary } from "../lib/chat-types";
import ConversationListItem from "./conversation-list-item";

export default function ConversationList({
  conversations,
}: {
  conversations: ConversationSummary[];
}) {
  const [editingConversationId, setEditingConversationId] = useState<string | null>(
    null,
  );

  return (
    <section aria-label="Your conversations">
      <p className="mb-2.5 ml-0.5 text-[11px] font-medium text-slate-500">
        {conversations.length}{" "}
        {conversations.length === 1 ? "conversation" : "conversations"}
      </p>
      <ul className="m-0 flex list-none flex-col gap-[9px] p-0">
        {conversations.map((conversation) => (
          <ConversationListItem
            conversation={conversation}
            isEditing={editingConversationId === conversation.id}
            key={conversation.id}
            onCancelRenaming={() => setEditingConversationId(null)}
            onStartRenaming={() => setEditingConversationId(conversation.id)}
          />
        ))}
      </ul>
    </section>
  );
}
