"use client";

import { useState } from "react";

/** Text to paste somewhere else, with a button that copies it. */
export function CopyText({ text }: { text: string }) {
  // Remembers which text was copied, so the button is ready again if it changes.
  const [copied, setCopied] = useState<string>();
  const [isFailed, setFailed] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="copy-text">
      <p>{text}</p>
      <button type="button" className="button button-small" onClick={copy}>
        {copied === text ? "Copied" : "Copy the update"}
      </button>
      <p role="status">
        {isFailed && "That didn’t work. Select the words above to copy them."}
      </p>
    </div>
  );
}
