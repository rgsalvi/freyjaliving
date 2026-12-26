"use client";

import { useState } from "react";
import { countries, countryTyped, homeCountry } from "@/content/countries";
import { Field } from "./enquiry-form";

const home = countries.find(({ id }) => id === homeCountry)!;
const others = countries.filter((country) => country !== home);

/** A phone number with a list of country codes beside it. */
export function PhoneField({
  label,
  hint,
  error,
}: {
  label: string;
  hint?: string;
  error?: string;
}) {
  const [country, setCountry] = useState(homeCountry);
  const { code } = countries.find(({ id }) => id === country) ?? home;
  return (
    <Field name="phone" label={label} hint={hint} error={error}>
      {(props) => (
        <div className="phone">
          <div className="phone-code">
            {/* The list lies over this, so only the code shows when it's closed. */}
            <span aria-hidden="true">+{code}</span>
            <select
              name="phoneCountry"
              aria-label="Country code"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            >
              {[home, ...others].map(({ id, name, code }) => (
                <option key={id} value={id}>
                  {name} +{code}
                </option>
              ))}
            </select>
          </div>
          <input
            {...props}
            type="tel"
            autoComplete="tel"
            maxLength={40}
            onChange={(event) =>
              setCountry(countryTyped(event.target.value, country))
            }
          />
        </div>
      )}
    </Field>
  );
}
