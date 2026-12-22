"use client";

import Link from "next/link";
import { authClient } from "../lib/auth-client";

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none">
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

export default function HomeActions() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || !session) {
    return null;
  }

  return (
    <nav className="home-actions" aria-label="Educator tools">
      <Link className="home-action-link" href="/conversations">
        <span className="tool-icon conversations-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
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
        </span>
        <span>View conversations</span>
        <span className="tool-arrow" aria-hidden="true">
          <ArrowUpRightIcon />
        </span>
      </Link>
      <Link className="home-action-link" href="/flashcards">
        <span className="tool-icon flashcards-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect
              x="6"
              y="5"
              width="13"
              height="15"
              rx="2.5"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M9 9h7M9 12h5M4 8v11a2 2 0 0 0 2 2h10"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span>View flashcards</span>
        <span className="tool-arrow" aria-hidden="true">
          <ArrowUpRightIcon />
        </span>
      </Link>
      <Link className="home-action-link" href="/quizzes">
        <span className="tool-icon quizzes-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3.5 14.4 9l5.6 2-5.6 2L12 18.5 9.6 13 4 11l5.6-2L12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="m18.5 17 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"
              fill="currentColor"
            />
          </svg>
        </span>
        <span>View mini-quizzes</span>
        <span className="tool-arrow" aria-hidden="true">
          <ArrowUpRightIcon />
        </span>
      </Link>
    </nav>
  );
}
