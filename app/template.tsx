import { ViewTransition, type ReactNode } from "react";

/**
 * Crossfades between pages. Changes within a page, such as a form showing its
 * result, happen straight away.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
