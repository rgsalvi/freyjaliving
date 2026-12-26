"use client";

import { EnquiryForm, Field } from "./enquiry-form";
import { PersonFields } from "./person-fields";

export function QuestionForm() {
  return (
    <EnquiryForm
      kind="question"
      submitLabel="Send your question"
      sent={
        <>
          <h2>We have your question.</h2>
          <p>Someone from Freyja will reply using the details you gave us.</p>
        </>
      }
    >
      {(errors) => (
        <>
          <PersonFields errors={errors} />
          <Field name="message" label="Your question" error={errors.message}>
            {(props) => <textarea {...props} rows={6} maxLength={3000} />}
          </Field>
        </>
      )}
    </EnquiryForm>
  );
}
