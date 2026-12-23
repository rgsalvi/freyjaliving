import type { Metadata } from "next";
import { Suspense } from "react";
import { ManageForm } from "@/components/manage-form";
import { requestLink, useLink } from "../actions";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SignInPage({
  searchParams,
}: PageProps<"/manage/sign-in">) {
  return (
    <section className="page-intro page-end wrap">
      <h1>Your bookings</h1>
      <Suspense>
        <SignIn searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SignIn({
  searchParams,
}: Pick<PageProps<"/manage/sign-in">, "searchParams">) {
  const { key } = await searchParams;
  // Asks for a tap, because some inboxes open links by themselves to check them.
  return typeof key === "string" ? (
    <ManageForm action={useLink} label="Sign in">
      <input type="hidden" name="key" value={key} />
    </ManageForm>
  ) : (
    <>
      <p>
        We’ll email a sign-in link to Freyja’s inbox. It works once, for 15
        minutes.
      </p>
      <ManageForm action={requestLink} label="Email me a link" />
    </>
  );
}
