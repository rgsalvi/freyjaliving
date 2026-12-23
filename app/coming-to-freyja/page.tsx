import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { GiftForm, GiftFormFromAddress } from "@/components/gift-form";
import { SharePost } from "@/components/share-post";
import {
  hasGifts,
  instagramName,
  isSharingOpen,
  post,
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
              {hasGifts && ", then pick a welcome gift from us"}.
            </>
          ) : (
            <>
              Once booking opens, guests can share this post on Instagram and
              tag {instagramName}
              {hasGifts && ", then pick a welcome gift from us"}.
            </>
          )}
        </p>
        {!isSharingOpen && (
          <p className="test-note">
            This is a preview, so the post can’t be shared yet.
            {hasGifts &&
              " Gifts start with real bookings, and a test booking doesn’t earn one."}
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
        <SharePost>
          {hasGifts && (
            <Suspense fallback={<GiftForm />}>
              <GiftFormFromAddress />
            </Suspense>
          )}
        </SharePost>
      </section>
    </>
  );
}
