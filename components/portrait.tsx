import Image from "next/image";
import type { Woman } from "@/content/women";
import { Drawing } from "./drawing";

/** Her photograph, or a drawing of what she does until there is one. */
export function Portrait({ woman, sizes }: { woman: Woman; sizes: string }) {
  return (
    <div className="portrait">
      {woman.photo ? (
        <Image
          src={`/women/${woman.photo.file}`}
          alt={woman.photo.alt}
          fill
          sizes={sizes}
        />
      ) : (
        <Drawing name={woman.drawing} />
      )}
    </div>
  );
}
