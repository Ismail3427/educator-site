import Link from "next/link";
import { TriangleAlertIcon } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";

export default function CollectionErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <Alert
        variant="destructive"
        className="w-full rounded-xl border-destructive/25 bg-card p-4"
      >
        <TriangleAlertIcon aria-hidden="true" />
        <AlertTitle>We couldn&apos;t load this</AlertTitle>
        <AlertDescription className="col-start-2 mt-1 text-destructive/90">
          <p>{message}</p>
        </AlertDescription>
      </Alert>
      <Link
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "rounded-full bg-card",
        })}
        href="/signin"
      >
        Sign in and try again
      </Link>
    </div>
  );
}
