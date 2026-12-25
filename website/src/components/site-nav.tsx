"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { appNavItems, isNavItemActive } from "@/lib/nav-items";

type SiteNavLinksProps = {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
};

export function SiteNavLinks({ variant, onNavigate }: SiteNavLinksProps) {
  const pathname = usePathname();

  return (
    <>
      {appNavItems.map(({ href, label, icon: Icon }) => {
        const isActive = isNavItemActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={
              variant === "desktop"
                ? cn(
                    "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isActive && "bg-secondary font-medium text-foreground",
                  )
                : cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isActive && "bg-secondary font-medium text-foreground",
                  )
            }
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export function SiteNavLinksFallback({
  variant,
}: {
  variant: "desktop" | "mobile";
}) {
  return (
    <>
      {appNavItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={
            variant === "desktop"
              ? "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              : "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          }
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </>
  );
}
