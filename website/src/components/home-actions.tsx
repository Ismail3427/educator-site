"use client";

import { authClient } from "../lib/auth-client";

export default function HomeActions() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || !session) {
    return null;
  }

  return (
    <nav className="home-actions" aria-label="Educator tools">
      <button type="button">View conversations</button>
      <button type="button">View flashcards</button>
      <button type="button">View mini-quizzes</button>
    </nav>
  );
}
