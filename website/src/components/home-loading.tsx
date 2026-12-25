import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <main
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-5 pb-20 pt-16 sm:px-8"
      aria-busy="true"
      aria-label="Loading Educator"
    >
      <Skeleton className="h-3.5 w-32 rounded-full" aria-hidden="true" />
      <Skeleton
        className="mt-5 h-11 w-[min(80%,420px)] rounded-full"
        aria-hidden="true"
      />
      <Skeleton
        className="mt-4 h-4 w-[min(64%,340px)] rounded-full"
        aria-hidden="true"
      />
      <Skeleton
        className="mt-12 h-28 w-full max-w-xl rounded-2xl"
        aria-hidden="true"
      />
    </main>
  );
}
