"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ChevronDownIcon,
  HeartIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { appNavItems } from "@/lib/nav-items";
import { authClient } from "../lib/auth-client";
import EducatorLogo from "./educator-logo";
import { SiteNavLinks, SiteNavLinksFallback } from "./site-nav";

export default function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [logoutError, setLogoutError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName = session?.user.name || session?.user.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  async function handleSignOut() {
    setLogoutError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setLogoutError(
          error.message ?? "Unable to sign out. Please try again.",
        );
        return;
      }

      setMobileMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            className="inline-flex shrink-0 items-center"
            href="/"
            aria-label="Educator home"
          >
            <EducatorLogo className="h-12 w-auto" priority />
          </Link>
          <span
            className="hidden border-l border-border pl-3 text-xs font-medium text-muted-foreground lg:inline"
            aria-hidden="true"
          >
            AI study companion for students
          </span>
        </div>

        {/* {!isPending && session ? (
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 md:flex"
          >
            <Suspense fallback={<SiteNavLinksFallback variant="desktop" />}>
              <SiteNavLinks variant="desktop" />
            </Suspense>
          </nav>
        ) : null} */}

        <div className="flex items-center gap-2">
          <Link
            href="/donate"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "rounded-full border-primary/20 text-primary",
            })}
          >
            <HeartIcon className="size-4" aria-hidden="true" />
            <span>Donate</span>
          </Link>
          {!isPending && session ? (
            <>
              {logoutError ? (
                <p
                  className="hidden max-w-52 text-xs text-destructive lg:block"
                  role="alert"
                >
                  {logoutError}
                </p>
              ) : null}

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      className="h-9 gap-2 rounded-full px-1.5 sm:pr-2.5"
                      aria-label="Account menu"
                    />
                  }
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                      {initial || <UserIcon className="size-3.5" />}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                    {displayName}
                  </span>
                  <ChevronDownIcon
                    className="hidden size-3.5 text-muted-foreground sm:block"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {session.user.name || "Your account"}
                      </span>
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {session.user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {appNavItems.map(({ href, label, icon: Icon }) => (
                      <DropdownMenuItem
                        key={href}
                        render={<Link href={href} />}
                        className="px-2 py-1.5"
                      >
                        <Icon aria-hidden="true" />
                        {label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      className="px-2 py-1.5"
                      onClick={handleSignOut}
                    >
                      <LogOutIcon aria-hidden="true" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden"
                      aria-label="Open navigation menu"
                    />
                  }
                >
                  <MenuIcon aria-hidden="true" />
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-[min(88vw,340px)] gap-0 p-0"
                >
                  <SheetHeader className="border-b border-border p-5 pr-14">
                    <SheetTitle className="text-lg tracking-[-0.03em]">
                      Menu
                    </SheetTitle>
                    <SheetDescription>
                      Jump back into your study space.
                    </SheetDescription>
                  </SheetHeader>
                  {/* <nav
                    aria-label="Mobile"
                    className="flex flex-1 flex-col gap-1 p-3"
                  >
                    <Suspense
                      fallback={<SiteNavLinksFallback variant="mobile" />}
                    >
                      <SiteNavLinks
                        variant="mobile"
                        onNavigate={() => setMobileMenuOpen(false)}
                      />
                    </Suspense>
                  </nav> */}
                  <div className="border-t border-border p-4">
                    <div className="mb-3 flex items-center gap-2.5">
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                          {initial || <UserIcon className="size-3.5" />}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {session.user.name || "Your account"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleSignOut}
                      type="button"
                    >
                      <LogOutIcon data-icon="inline-start" aria-hidden="true" />
                      Log out
                    </Button>
                    {logoutError ? (
                      <p className="mt-2 text-xs text-destructive" role="alert">
                        {logoutError}
                      </p>
                    ) : null}
                  </div>
                </SheetContent>
              </Sheet>
            </>
          ) : !isPending ? (
            <>
              <Link
                href="/signin"
                className={buttonVariants({
                  variant: "ghost",
                  className: "rounded-full px-4",
                })}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={buttonVariants({
                  className: "rounded-full px-4",
                })}
              >
                Get started
              </Link>
            </>
          ) : (
            <span
              className="h-8 w-20 animate-pulse rounded-full bg-muted"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </header>
  );
}
