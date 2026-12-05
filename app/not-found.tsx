import Link from "next/link";

export default function NotFound() {
  return (
    <main className="content info-page">
      <h1>Not found</h1>
      <p className="soft">The page you’re looking for doesn’t exist.</p>
      <Link className="text-link" href="/">
        Return home
      </Link>
    </main>
  );
}