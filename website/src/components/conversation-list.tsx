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
      <p className="collection-count">
        {conversations.length}{" "}
        {conversations.length === 1 ? "conversation" : "conversations"}
      </p>
      <ul className="conversation-list">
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
