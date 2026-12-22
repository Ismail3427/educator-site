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
    <div className="flex flex-col items-center rounded-[18px] border border-emerald-950/10 bg-white/75 px-6 py-10 text-center max-sm:px-[18px] max-sm:py-7">
      <span className="mb-[15px] grid size-[50px] place-items-center rounded-2xl bg-[#e8f0f1] text-accent [&_svg]:size-[22px]" aria-hidden="true">
        {icon}
      </span>
      <h2 className="m-0 text-[17px] font-semibold text-[#2f3d33]">{title}</h2>
      <p className="my-2 mb-[18px] text-xs leading-relaxed text-muted">{description}</p>
      <Link className="inline-flex min-h-10 items-center justify-center rounded-[11px] bg-accent-strong px-[15px] text-[11px] font-semibold text-white no-underline transition hover:bg-[#244c32] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" href={actionHref}>
        {actionLabel}
      </Link>
    </div>
  );
}
