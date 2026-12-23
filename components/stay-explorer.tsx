"use client";

import Link from "next/link";
import { useState } from "react";
import { apartment, stayOption, type StayType } from "@/content/homes";
import { site } from "@/content/site";
import { StayMap } from "./stay-map";

export function StayExplorer() {
  const [stay, setStay] = useState<StayType>("bed");
  const option = stayOption(apartment, stay)!;

  return (
    <div className="stay-explorer">
      <div className="stay-choices">
        <fieldset>
          <legend className="visually-hidden">Ways to stay</legend>
          {apartment.stayOptions.map((item) => (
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
            {option.detail} {option.basis}.
          </p>
          <Link href={`/book?home=${apartment.slug}&stay=${stay}`} className="button">
            {site.cta}
          </Link>
        </div>
      </div>
      <figure className="stay-figure">
        <StayMap stay={stay} />
        <figcaption>
          The Siolim apartment, as planned. This shows what you would
          share, not the layout of the rooms.
        </figcaption>
      </figure>
    </div>
  );
}
