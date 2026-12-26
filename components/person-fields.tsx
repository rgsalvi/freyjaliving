import type { EnquiryErrors } from "@/lib/enquiry";
import { Field } from "./enquiry-form";
import { PhoneField } from "./phone-field";

export function PersonFields({ errors }: { errors: EnquiryErrors }) {
  return (
    <>
      <Field name="name" label="Your name" error={errors.name}>
        {(props) => <input {...props} autoComplete="name" maxLength={120} />}
      </Field>
      <Field
        name="email"
        label="Email"
        hint="Give us an email address, a phone number or both."
        error={errors.email}
      >
        {(props) => (
          <input {...props} type="email" autoComplete="email" maxLength={200} />
        )}
      </Field>
      <PhoneField label="Phone or WhatsApp" error={errors.phone} />
    </>
  );
}
