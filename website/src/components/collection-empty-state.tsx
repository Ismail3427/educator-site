import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
    <Card className="items-center rounded-2xl border-border/70 bg-card/85 px-6 py-10 text-center shadow-sm max-sm:px-[18px] max-sm:py-7">
      <CardContent className="flex flex-col items-center px-0">
        <span className="mb-[15px] grid size-[50px] place-items-center rounded-2xl bg-accent/10 text-accent [&_svg]:size-[22px]" aria-hidden="true">
          {icon}
        </span>
        <h2 className="m-0 text-[17px] font-semibold text-[#2f3d33]">{title}</h2>
        <p className="my-2 mb-[18px] text-xs leading-relaxed text-muted">{description}</p>
        <Link
          className={buttonVariants({
            className: "rounded-[11px] px-[15px] text-[11px] font-semibold no-underline",
          })}
          href={actionHref}
        >
          {actionLabel}
        </Link>
      </CardContent>
    </Card>
  );
}
