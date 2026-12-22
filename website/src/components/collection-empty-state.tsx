import Link from "next/link";
import type { ReactNode } from "react";

export default function CollectionEmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref = "/",
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  actionHref?: string;
}) {
  return (
    <div className="collection-state collection-empty">
      <span className="collection-empty-icon" aria-hidden="true">
        {icon}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      <Link className="collection-primary-link" href={actionHref}>
        {actionLabel}
      </Link>
    </div>
  );
}
