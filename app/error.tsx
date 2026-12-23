"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="page-intro wrap page-end">
      <h1>This page didn’t load.</h1>
      <p className="lead">Something went wrong on our side. Try it again.</p>
      <div className="actions">
        <button type="button" className="button" onClick={retry}>
          Try again
        </button>
        <Link href="/" className="text-link">
          Go to the home page
        </Link>
      </div>
    </section>
  );
}
