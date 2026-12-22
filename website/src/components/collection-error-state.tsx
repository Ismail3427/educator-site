import Link from "next/link";

export default function CollectionErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="collection-state collection-error" role="alert">
      <p>{message}</p>
      <Link href="/signin">Sign in and try again</Link>
    </div>
  );
}
