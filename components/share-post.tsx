"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  caption,
  hasGifts,
  isSharingOpen,
  post,
} from "@/content/sharing";

const fileName = "next-stop-freyja.jpg";

/**
 * Fetched before she taps, because phones only open their share menu straight
 * after a tap. Stays undefined where a picture can't be shared, as on most
 * computers, and she saves it instead.
 */
function useShareablePicture() {
  const [files, setFiles] = useState<File[]>();
  useEffect(() => {
    if (!isSharingOpen || !navigator.canShare) return;
    let isCurrent = true;
    fetch(post.file)
      .then((response) => response.blob())
      .then((blob) => {
        const picture = [new File([blob], fileName, { type: "image/jpeg" })];
        if (isCurrent && navigator.canShare({ files: picture })) {
          setFiles(picture);
        }
      })
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, []);
  return files;
}

/** `children` is the form for picking a gift, if there are any. */
export function SharePost({ children }: { children?: ReactNode }) {
  const files = useShareablePicture();
  const [copied, setCopied] = useState<"yes" | "failed">();

  async function copy() {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <ol className="share-steps">
      <li>
        <h2>Copy the caption</h2>
        <p className="share-caption">{caption}</p>
        <button
          type="button"
          className="button"
          disabled={!isSharingOpen}
          onClick={copy}
        >
          {copied === "yes" ? "Copied" : "Copy the caption"}
        </button>
        <p role="status">
          {copied === "failed" &&
            "That didn’t work. Press and hold the caption to copy it."}
        </p>
      </li>
      <li>
        <h2>Share the picture</h2>
        <p>
          {files
            ? "Choose Instagram, then paste your caption."
            : "Save it, add it to a new post on Instagram, then paste your caption."}{" "}
          Change the words if you like, and keep the tag so that we see it.
          {hasGifts &&
            " Please keep #freegift too, because the gift is a thank-you for sharing."}
        </p>
        {!isSharingOpen ? (
          <button type="button" className="button" disabled>
            Share the picture
          </button>
        ) : files ? (
          <div className="actions">
            <button
              type="button"
              className="button"
              // Closing the share menu counts as an error, and needs no message.
              onClick={() => navigator.share({ files }).catch(() => {})}
            >
              Share the picture
            </button>
            <a href={post.file} download={fileName} className="text-link">
              Save it instead
            </a>
          </div>
        ) : (
          <a href={post.file} download={fileName} className="button">
            Save the picture
          </a>
        )}
      </li>
      {children && (
        <li id="gift">
          <h2>Pick your gift</h2>
          <p>
            One for each woman who shares. If friends are staying with you, send
            them this page so that they can pick their own.
          </p>
          {children}
        </li>
      )}
      <li>
        <h2>Keep the details to yourself</h2>
        <p>
          The post doesn’t say when you’re coming or which home you’re in.
          Please share those only with people you trust.
        </p>
        <p>
          If your account is private, we won’t see your tag. Show us the post
          when you arrive{hasGifts && ", and the gift is yours"}.
        </p>
      </li>
    </ol>
  );
}
