import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default function CollectionErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <Card className="rounded-2xl border-border/70 bg-card/85 p-8 text-center shadow-sm max-sm:px-[18px] max-sm:py-7" role="alert">
      <CardContent className="px-0">
        <p className="m-0 mb-[18px] text-xs leading-relaxed text-destructive">{message}</p>
        <Link className={buttonVariants({ variant: "link", className: "h-auto p-0 text-xs" })} href="/signin">
          Sign in and try again
        </Link>
      </CardContent>
    </Card>
  );
}
