import { initBotId } from "botid/client/core";
import { enquiryPath } from "@/content/site";

// The pages with an enquiry form. lib/human.ts checks what they send, and turns
// away anything sent from a page that isn't listed here.
initBotId({
  protect: [
    { path: "/contact", method: "POST" },
    { path: enquiryPath, method: "POST" },
  ],
});
