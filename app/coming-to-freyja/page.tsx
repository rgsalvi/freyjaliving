import type { Metadata } from "next";
import Image from "next/image";
import { SharePost } from "@/components/share-post";
import {
  instagramName,
  isSharingOpen,
  post,
  welcomeGift,
} from "@/content/sharing";

export const metadata: Metadata = {
  title: "Tell Your People You’re Coming",
  robots: { index: false, follow: false },
};

export default function ComingToFreyjaPage() {
  return (
    <>
      <section className="page-intro wrap">
        <h1>Tell your people you’re coming to Freyja.</h1>
        <p className="lead">
          {isSharingOpen ? (
            <>
              Here’s a post for your Instagram. Share it and tag {instagramName}
              {welcomeGift && `, and we’ll have ${welcomeGift} waiting for you`}
              .
            </>
          ) : (
            <>
              Once booking opens, guests can share this post on Instagram and
              tag {instagramName}
              {welcomeGift && ` to get ${welcomeGift}`}.
            </>
          )}
        </p>
        {!isSharingOpen && (
          <p className="test-note">
            This is a preview, so the buttons don’t work yet and there’s no gift
            for sharing it.
          </p>
        )}
      </section>
      <section className="wrap page-end share">
        <Image
          src={post.file}
          width={post.width}
          height={post.height}
          alt={post.alt}
          sizes="(min-width: 900px) 26rem, 100vw"
          className="share-picture"
          priority
        />
        <SharePost />
      </section>
    </>
  );
}
