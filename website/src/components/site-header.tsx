"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { UserButton, useClerk, useUser } from "@clerk/nextjs";
import {
  HeartIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import EducatorLogo from "./educator-logo";
import { SiteNavLinks, SiteNavLinksFallback } from "./site-nav";

export default function SiteHeader() {
  const router = useRouter();
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [logoutError, setLogoutError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const displayName = user?.fullName || user?.firstName || userEmail;
  const initial = displayName.charAt(0).toUpperCase();

  async function handleSignOut() {
    setLogoutError("");
    try {
      await signOut();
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

        {isLoaded && user ? (
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 md:flex"
          >
            <Suspense fallback={<SiteNavLinksFallback variant="desktop" />}>
              <SiteNavLinks variant="desktop" />
            </Suspense>
          </nav>
        ) : null}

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
          {isLoaded && user ? (
            <>
              {logoutError ? (
                <p
                  className="hidden max-w-52 text-xs text-destructive lg:block"
                  role="alert"
                >
                  {logoutError}
                </p>
              ) : null}

              <UserButton
                showName
                userProfileMode="navigation"
                userProfileUrl="/account"
                appearance={{
                  elements: {
                    userButtonTrigger: "rounded-full",
                  },
                }}
              />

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
                  <nav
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
                  </nav>
                  <div className="border-t border-border p-4">
                    <div className="mb-3 flex items-center gap-2.5">
                      <Avatar className="size-8">
                        <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                          {initial || <UserIcon className="size-3.5" />}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.fullName || user.firstName || "Your account"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {userEmail}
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
          ) : isLoaded ? (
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
