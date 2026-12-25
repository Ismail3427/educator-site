import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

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
    <Empty className="border border-dashed border-border bg-card/60 px-6 py-14">
      <EmptyHeader className="max-w-md gap-2">
        <EmptyMedia
          variant="icon"
          className="mb-2 size-11 rounded-xl bg-secondary text-primary [&_svg:not([class*='size-'])]:size-5"
        >
          {icon}
        </EmptyMedia>
        <EmptyTitle className="text-base font-semibold tracking-[-0.015em]">
          {title}
        </EmptyTitle>
        <EmptyDescription className="text-sm leading-relaxed">
          {description}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          className={buttonVariants({
            className: "rounded-full px-4",
          })}
          href={actionHref}
        >
          {actionLabel}
        </Link>
      </EmptyContent>
    </Empty>
  );
}
