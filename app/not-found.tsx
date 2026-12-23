import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <section className="page-intro wrap page-end">
      <h1>This road doesn’t go anywhere.</h1>
      <p className="lead">
        The page you’re after has moved or was never here. These do exist:
      </p>
      <div className="actions">
        <Link href="/" className="button">
          Go to the home page
        </Link>
        <Link href="/homes/siolim-goa" className="text-link">
          See our Siolim home
        </Link>
      </div>
    </section>
  );
}
