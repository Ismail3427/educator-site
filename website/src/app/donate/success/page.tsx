import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DonationSuccessPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 place-items-center px-4 py-10 sm:px-8 sm:py-14">
      <Card className="mx-auto w-full max-w-lg gap-0 rounded-3xl border-border/70 bg-card/95 p-0 text-center shadow-xl shadow-primary/5">
        <CardContent className="flex flex-col items-center px-7 py-10 sm:px-10">
          <span className="mb-5 grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
            <CircleCheck className="size-8" aria-hidden="true" />
          </span>
          <h1 className="m-0 text-2xl font-semibold tracking-tight">
            Thank you for your support
          </h1>
          <p className="mb-6 mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Your donation helps keep Educator focused on accessible learning.
          </p>
          <Link
            className={buttonVariants({ className: "no-underline" })}
            href="/"
          >
            Back to Educator
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
