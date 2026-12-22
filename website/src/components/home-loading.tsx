export default function HomeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center gap-[13px]" aria-busy="true" aria-label="Loading Educator">
      <span className="size-[50px] animate-pulse rounded-2xl bg-slate-200" aria-hidden="true" />
      <span className="mt-2.5 h-[42px] w-[min(76%,410px)] animate-pulse rounded-full bg-slate-200" aria-hidden="true" />
      <span className="h-[13px] w-[min(64%,340px)] animate-pulse rounded-full bg-slate-200" aria-hidden="true" />
    </main>
  );
}
