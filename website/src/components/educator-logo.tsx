"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

export default function EducatorLogo({
  className,
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  const imageClassName = cn("h-8 w-auto select-none", className);

  return (
    <>
      <Image
        src="/educator-logo.png"
        alt="Educator"
        width={230}
        height={166}
        priority={priority}
        className={cn(imageClassName, "dark:hidden")}
      />
      <Image
        src="/educator-logo-dark.png"
        alt="Educator"
        width={230}
        height={166}
        priority={priority}
        className={cn(imageClassName, "hidden dark:block")}
      />
    </>
  );
}
