import Link from "next/link";

function BackArrowIcon() {
  return (
    <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="m9.5 3.5-5 4.5 5 4.5M5 8h7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CollectionPageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <Link className="inline-flex items-center gap-[7px] text-xs font-semibold text-slate-600 no-underline transition hover:text-accent-strong focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/30" href="/">
        <BackArrowIcon />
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
