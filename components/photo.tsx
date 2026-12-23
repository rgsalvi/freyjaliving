import Image from "next/image";
import { photos, type Photo as PhotoRecord, type PhotoName } from "@/content/photos";

type Props = {
  name: PhotoName;
  /** Width and height of the frame, such as "4 / 5". */
  ratio?: string;
  sizes: string;
  shape?: "sweep-left" | "sweep-right";
  caption?: string;
  /** Loads straight away. Use it only for a picture at the top of a page. */
  priority?: boolean;
  className?: string;
};

export function Photo({
  name,
  ratio,
  sizes,
  shape,
  caption,
  priority,
  className = "",
}: Props) {
  const photo: PhotoRecord = photos[name];
  return (
    <figure className={`photo ${className}`}>
      <div
        className={`photo-frame ${shape ?? ""}`}
        style={ratio ? { aspectRatio: ratio } : undefined}
      >
        <Image
          src={`/photos/${photo.file}`}
          alt={photo.alt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          style={photo.focus ? { objectPosition: photo.focus } : undefined}
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** The curved edges that the "sweep" picture frames are cut with. */
export function SweepShapes() {
  return (
    <svg className="shape-definitions" aria-hidden="true" focusable="false">
      <clipPath id="sweep-left" clipPathUnits="objectBoundingBox">
        <path d="M.2 0H1V1H.04C.3 .82 .2 .66 .09 .5C-.02 .33-.02 .14 .2 0Z" />
      </clipPath>
      <clipPath id="sweep-right" clipPathUnits="objectBoundingBox">
        <path d="M0 0H.8C1.02 .14 1.02 .33 .91 .5C.8 .66 .7 .82 .96 1H0Z" />
      </clipPath>
    </svg>
  );
}
