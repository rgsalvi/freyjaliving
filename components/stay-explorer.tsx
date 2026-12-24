"use client";

import Link from "next/link";
import { useState } from "react";
import { marigold, rateText, stayOption, type StayType } from "@/content/homes";
import { enquiryPath, site } from "@/content/site";
import { StayMap } from "./stay-map";

export function StayExplorer() {
  const [stay, setStay] = useState<StayType>("bed");
  const option = stayOption(marigold, stay)!;

  return (
    <div className="stay-explorer">
      <div className="stay-choices">
        <fieldset>
          <legend className="visually-hidden">Ways to stay</legend>
          {marigold.stayOptions.map((item) => (
            <label key={item.type} className="stay-choice">
              <input
                type="radio"
                name="stay-explorer"
                value={item.type}
                checked={stay === item.type}
                onChange={() => setStay(item.type)}
              />
              <span className="stay-choice-name">{item.name}</span>
              <span className="stay-choice-summary">{item.summary}</span>
            </label>
          ))}
        </fieldset>
        <div className="stay-next">
          <p className="stay-detail" aria-live="polite">
            {option.detail} {rateText(option)}, plus GST.
          </p>
          <Link
            href={`${enquiryPath}?home=${marigold.slug}&stay=${stay}`}
            className="button"
          >
            {site.cta}
          </Link>
        </div>
      </div>
      <figure className="stay-figure">
        <StayMap stay={option} />
        <figcaption>
          This shows what you would share in Marigold, not the layout of the
          rooms. There are two bathrooms: one attached to the master bedroom,
          which also has a long work table by the balcony, and one just across
          from the standard bedroom’s door.
        </figcaption>
      </figure>
    </div>
  );
}
