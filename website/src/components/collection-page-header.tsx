import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LibraryNav, LibraryNavFallback } from "./library-nav";

export default function CollectionPageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <Link
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2.5 rounded-full text-muted-foreground",
        })}
        href="/"
      >
        <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
        Back to chat
      </Link>

      <header className="mt-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
          Your library
        </p>
        <h1 className="mt-2.5 text-balance text-[clamp(1.9rem,4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-foreground">
          {title}
        </h1>
        <p className="mt-2 max-w-lg text-pretty text-[15px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      </header>

      <nav
        aria-label="Library sections"
        className="mt-7 flex gap-1 overflow-x-auto border-b border-border"
      >
        <Suspense fallback={<LibraryNavFallback />}>
          <LibraryNav />
        </Suspense>
      </nav>
    </div>
  );
}
