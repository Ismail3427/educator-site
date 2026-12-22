import Link from "next/link";

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
      <Link className="collection-back-link" href="/">
        <BackArrowIcon />
        Back to chat
      </Link>
      <header className="collection-heading">
        <p className="collection-eyebrow">YOUR LEARNING SPACE</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
    </>
  );
}
