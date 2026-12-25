import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DonationForm from "../../components/donation-form";
import { buttonVariants } from "@/components/ui/button";

export default function DonatePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-10 sm:px-8 sm:py-14">
      <Link
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2 w-fit text-muted-foreground no-underline",
        })}
        href="/"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Educator
      </Link>
      <section className="grid flex-1 place-items-center py-8">
        <DonationForm />
      </section>
    </main>
  );
}
