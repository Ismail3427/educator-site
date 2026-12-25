import Image from "next/image";
import { cn } from "@/lib/utils";

export default function EducatorMark({
  className,
}: {
  className?: string;
}) {
  return (
    <Image
      src="/educator-mark.png"
      alt=""
      aria-hidden="true"
      width={228}
      height={164}
      className={cn("h-5 w-auto shrink-0 select-none", className)}
    />
  );
}
