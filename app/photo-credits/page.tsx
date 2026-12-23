import type { Metadata } from "next";
import { stockPhotos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Photo Credits",
  description: "Who took the photographs on the Freyja Living website.",
  robots: { index: false },
};

export default function CreditsPage() {
  return (
    <article className="wrap prose page-end">
      <h1>Photo credits</h1>
      <p className="lead">
        The photographs of Marigold and Enso Villa show the homes themselves.
        The ones listed here are from Pexels. The people in them have no
        connection with Freyja, and none of the places is one of our homes.
      </p>
      <ul className="credits">
        {Object.values(stockPhotos).map((photo) => (
          <li key={photo.file}>
            <a href={photo.source}>{photo.alt}</a>
            <span>{photo.creator}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
