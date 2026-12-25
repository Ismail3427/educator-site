import Image from "next/image";
import { cn } from "@/lib/utils";

export default function EducatorLogo({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/educator-logo.png"
      alt="Educator"
      width={256}
      height={256}
      priority={priority}
      className={cn("h-8 w-auto select-none", className)}
    />
  );
}
