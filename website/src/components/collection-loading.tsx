import { Skeleton } from "@/components/ui/skeleton";

export default function CollectionLoading({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-3" role="status">
      <Skeleton className="h-3 w-24 rounded-full" aria-hidden="true" />
      <div className="flex flex-col gap-2.5">
        {[0, 1, 2].map((row) => (
          <Skeleton
            key={row}
            className="h-[68px] w-full rounded-xl"
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
