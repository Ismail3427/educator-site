import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center gap-[13px]" aria-busy="true" aria-label="Loading Educator">
      <Skeleton className="size-[50px] rounded-2xl" aria-hidden="true" />
      <Skeleton className="mt-2.5 h-[42px] w-[min(76%,410px)] rounded-full" aria-hidden="true" />
      <Skeleton className="h-[13px] w-[min(64%,340px)] rounded-full" aria-hidden="true" />
    </main>
  );
}
