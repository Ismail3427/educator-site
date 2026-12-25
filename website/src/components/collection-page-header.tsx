import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { buttonVariants } from "@/components/ui/button";

export default function CollectionPageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <Link
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2 w-fit text-muted-foreground hover:text-primary no-underline",
        })}
        href="/"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        Back to chat
      </Link>
      <header className="my-9 mb-7 mt-9 max-sm:mb-[23px] max-sm:mt-[30px]">
        <p className="mb-[9px] text-[10px] font-bold tracking-[1.4px] text-accent">YOUR LEARNING SPACE</p>
        <h1 className="m-0 text-[clamp(30px,4vw,40px)] font-semibold tracking-[-1.7px] text-[#223229]">{title}</h1>
        <p className="mt-[9px] text-[13px] text-muted">{description}</p>
      </header>
    </>
  );
}
