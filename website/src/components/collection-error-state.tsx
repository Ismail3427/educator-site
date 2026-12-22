import Link from "next/link";

export default function CollectionErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="rounded-[18px] border border-emerald-950/10 bg-white/75 p-8 text-center max-sm:px-[18px] max-sm:py-7" role="alert">
      <p className="m-0 mb-[18px] text-xs leading-relaxed text-red-800">{message}</p>
      <Link className="text-xs font-semibold text-accent-strong underline" href="/signin">Sign in and try again</Link>
    </div>
  );
}
