"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isNavItemActive, libraryNavItems } from "@/lib/nav-items";

const linkClassName =
  "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground";

export function LibraryNav() {
  const pathname = usePathname();

  return (
    <>
      {libraryNavItems.map(({ href, label, icon: Icon }) => {
        const isActive = isNavItemActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              linkClassName,
              isActive && "border-primary font-medium text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export function LibraryNavFallback() {
  return (
    <>
      {libraryNavItems.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className={linkClassName}>
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </>
  );
}
