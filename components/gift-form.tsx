"use client";

import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { chooseGift, type GiftState } from "@/app/coming-to-freyja/actions";
import { gifts, isSharingOpen } from "@/content/sharing";
import { isBookingOpen } from "@/content/site";
import { Field, FieldError } from "./enquiry-form";

/** Fills in the booking number carried by the link in her email. */
export function GiftFormFromAddress() {
  return <GiftForm booking={useSearchParams().get("booking") ?? ""} />;
}

export function GiftForm({ booking = "" }: { booking?: string }) {
  const [state, action, pending] = useActionState<GiftState, FormData>(
    chooseGift,
    { status: "idle" },
  );
  const [isChanging, setIsChanging] = useState(false);
  const [chosen, setChosen] = useState("");
  const question = gifts.find(({ name }) => name === chosen)?.question;
  const form = useRef<HTMLFormElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  const errors = state.status === "invalid" ? state.errors : {};
  const isPicked = state.status === "picked" && !isChanging;

  useEffect(() => {
    if (state.status === "invalid") {
      form.current
        ?.querySelector<HTMLElement>(
          state.errors.gift ? "[name=gift]" : "[aria-invalid=true]",
        )
        ?.focus();
    } else if (state.status !== "idle") {
      outcome.current?.focus();
    }
  }, [state]);

  return (
    <>
      {isPicked && (
        <div className="form-sent" ref={outcome} tabIndex={-1} role="status">
          <h3>{state.gift}. Lovely choice.</h3>
          <p>
            {isSharingOpen
              ? "We’ve made a note of it. We’ll look out for your post, and for you."
              : "That’s how it will work once booking opens. This was a test, so there’s no gift this time."}
          </p>
          <button
            type="button"
            className="link-button"
            onClick={() => setIsChanging(true)}
          >
            Pick something else
          </button>
        </div>
      )}
      <form
        ref={form}
        className="gift-form"
        // Hidden rather than removed, so that what she typed is still there.
        hidden={isPicked}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const data = new FormData(event.currentTarget);
          setIsChanging(false);
          startTransition(() => action(data));
        }}
      >
        <fieldset disabled={!isBookingOpen}>
          <legend className="visually-hidden">Welcome gifts</legend>
          {gifts.map(({ name, note }) => (
            <label key={name} className="stay-choice">
              <input
                type="radio"
                name="gift"
                value={name}
                checked={chosen === name}
                onChange={() => setChosen(name)}
                aria-describedby={errors.gift ? "gift-error" : undefined}
              />
              <span className="stay-choice-name">{name}</span>
              <span className="stay-choice-summary">{note}</span>
            </label>
          ))}
          <FieldError name="gift" error={errors.gift} />
        </fieldset>
        {isBookingOpen && (
          <>
            {question && (
              <Field
                name="detail"
                label={question.label}
                hint={question.hint}
                error={errors.detail}
              >
                {(props) => (
                  <input {...props} autoComplete="off" maxLength={80} />
                )}
              </Field>
            )}
            <div className="field-pair">
              <Field name="name" label="Your name" error={errors.name}>
                {(props) => (
                  <input {...props} autoComplete="name" maxLength={80} />
                )}
              </Field>
              <Field
                name="instagram"
                label="Your Instagram name"
                error={errors.instagram}
              >
                {(props) => (
                  <input
                    {...props}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="@"
                    maxLength={200}
                  />
                )}
              </Field>
            </div>
            <Field
              name="booking"
              label="Booking number"
              hint="It starts with FL, and it’s in your confirmation email."
              error={errors.booking}
            >
              {(props) => (
                <input
                  {...props}
                  defaultValue={booking}
                  autoCapitalize="characters"
                  autoComplete="off"
                  maxLength={20}
                />
              )}
            </Field>
            {state.status === "failed" && (
              <div
                className="form-failed"
                ref={outcome}
                tabIndex={-1}
                role="alert"
              >
                <p>{state.message}</p>
              </div>
            )}
            <button className="button" type="submit" aria-disabled={pending}>
              {pending
                ? "One moment"
                : isSharingOpen
                  ? "Pick this gift"
                  : "Try picking this gift"}
            </button>
          </>
        )}
      </form>
    </>
  );
}
