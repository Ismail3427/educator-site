import Image from "next/image";
import { cn } from "@/lib/utils";

export default function EducatorMark({
  className,
}: {
  className?: string;
}) {
  return (
    <Image
      src="/educator-logo.png"
      alt=""
      aria-hidden="true"
      width={256}
      height={256}
      className={cn("h-6 w-auto shrink-0 select-none", className)}
    />
  );
}
