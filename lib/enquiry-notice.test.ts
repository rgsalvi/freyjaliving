import { expect, it } from "vitest";
import { marigold, stayOption } from "@/content/homes";
import { enquiryNotice } from "./enquiry-notice";

const phone = "+91 98765 43210";

it("brings a question with a number that can be tapped", () => {
  const { subject, text, html } = enquiryNotice({
    kind: "question",
    name: "Asha",
    phone,
    message: "Is it <b>quiet</b>?",
  });
  expect(subject).toBe("Question from Asha");
  expect(html).toContain('href="tel:+919876543210"');
  expect(html).toContain('href="https://wa.me/919876543210"');
  expect(html).not.toContain("mailto:");
  expect(html).not.toContain("<b>quiet");
  expect(text).toContain(`Phone: ${phone}`);
});

it("brings a stay enquiry with everything she chose", () => {
  const { html, text } = enquiryNotice({
    kind: "stay",
    name: "Asha",
    email: "asha@example.com",
    women: 1,
    home: marigold,
    stay: stayOption(marigold, "bed"),
    arrival: "2027-02-01",
  });
  expect(html).toContain("mailto:asha%40example.com");
  expect(html).not.toContain("tel:");
  for (const words of ["Marigold", "2027-02-01", "Not decided"]) {
    expect(html).toContain(words);
    expect(text).toContain(words);
  }
});
