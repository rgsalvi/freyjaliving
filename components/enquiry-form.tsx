"use client";

import Link from "next/link";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { sendEnquiry, type EnquiryState } from "@/app/actions";
import { site, whatsappLinkWith } from "@/content/site";
import { earliestToday, writtenText, type EnquiryErrors } from "@/lib/enquiry";

const patience = 25_000;

/**
 * Sends the form. An ad blocker can stop the spam check, and a connection can
 * drop. Either way she keeps what she wrote and sees other ways to send it.
 */
async function send(previous: EnquiryState, form: FormData) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      sendEnquiry(previous, form),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("No answer in time.")), patience);
      }),
    ]);
  } catch (error) {
    console.error("Enquiry not sent:", error);
    return {
      status: "failed" as const,
      message:
        "We couldn’t confirm that your message was sent. Everything you wrote is still here, so please try again, or send it to us directly.",
      enquiry: writtenText(form, earliestToday()),
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Sends the form and shows the outcome. Used by both enquiry forms. */
export function EnquiryForm({
  kind,
  submitLabel,
  sent,
  children,
}: {
  kind: "stay" | "question";
  submitLabel: string;
  sent: ReactNode;
  children: (errors: EnquiryErrors) => ReactNode;
}) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(
    send,
    { status: "idle" },
  );
  const form = useRef<HTMLFormElement>(null);
  const outcome = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "invalid") {
      form.current
        ?.querySelector<HTMLElement>("[aria-invalid=true]")
        ?.focus();
    } else if (state.status !== "idle") {
      outcome.current?.focus();
    }
  }, [state]);

  if (state.status === "sent") {
    return (
      <div className="form-sent" ref={outcome} tabIndex={-1} role="status">
        {sent}
      </div>
    );
  }

  return (
    <form
      ref={form}
      action={action}
      noValidate
      onSubmit={(event) => {
        // Submitting this way keeps what was typed if something needs fixing.
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="kind" value={kind} />
      <div className="trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {children(state.status === "invalid" ? state.errors : {})}
      {state.status === "failed" && (
        <div className="form-failed" ref={outcome} tabIndex={-1} role="alert">
          <p>{state.message}</p>
          <OtherWays enquiry={state.enquiry} />
        </div>
      )}
      <button className="button" type="submit" aria-disabled={pending}>
        {pending ? "Sending" : submitLabel}
      </button>
      <p className="form-note">
        We use what you send only to answer you. Read our{" "}
        <Link href="/privacy">privacy notice</Link>.
      </p>
    </form>
  );
}

/** Hands over what was written to WhatsApp or the visitor's own email. */
function OtherWays({ enquiry }: { enquiry: string }) {
  const whatsapp = whatsappLinkWith(enquiry);
  const { email } = site.contact;
  return (
    <ul>
      {whatsapp && (
        <li>
          <a href={whatsapp} target="_blank" rel="noopener">
            Send this on WhatsApp
          </a>
        </li>
      )}
      {email && (
        <li>
          <a
            href={`mailto:${email}?subject=${encodeURIComponent("Freyja Living enquiry")}&body=${encodeURIComponent(enquiry)}`}
          >
            Send this by email
          </a>
        </li>
      )}
    </ul>
  );
}

export function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: (props: {
    id: string;
    name: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const described = [hint && `${name}-hint`, error && `${name}-error`]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && (
        <p className="field-hint" id={`${name}-hint`}>
          {hint}
        </p>
      )}
      {children({
        id: name,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": described || undefined,
      })}
      <FieldError name={name} error={error} />
    </div>
  );
}

export function FieldError({
  name,
  error,
}: {
  name: string;
  error?: string;
}) {
  return error ? (
    <p className="field-error" id={`${name}-error`}>
      {error}
    </p>
  ) : null;
}

export function PersonFields({ errors }: { errors: EnquiryErrors }) {
  return (
    <>
      <Field name="name" label="Your name" error={errors.name}>
        {(props) => <input {...props} autoComplete="name" maxLength={120} />}
      </Field>
      <Field
        name="contact"
        label="Email or phone"
        hint="Include the country code if you give a phone number."
        error={errors.contact}
      >
        {(props) => <input {...props} autoComplete="email" maxLength={200} />}
      </Field>
    </>
  );
}
