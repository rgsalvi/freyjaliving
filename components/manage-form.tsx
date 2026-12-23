"use client";

import { useActionState, type ReactNode } from "react";
import type { Result } from "@/app/manage/actions";

/** A form that says how its action went. */
export function ManageForm({
  action,
  label,
  quiet = false,
  children,
}: {
  action: (previous: Result, form: FormData) => Promise<Result>;
  label: string;
  quiet?: boolean;
  children?: ReactNode;
}) {
  const [result, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className="manage-form">
      {children}
      <button
        className={quiet ? "link-button" : "button button-small"}
        disabled={pending}
      >
        {pending ? "One moment" : label}
      </button>
      {result && (
        <p role="status" className={result.ok ? undefined : "field-error"}>
          {result.message}
        </p>
      )}
    </form>
  );
}
