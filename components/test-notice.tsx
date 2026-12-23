import Link from "next/link";
import { enquiryPath, site, whatsappLink } from "@/content/site";

/** Says that booking is a test, and where to go for a real stay. */
export function TestNotice() {
  if (site.status !== "testing") return null;
  return (
    <div className="test-note">
      <p>
        <strong>
          This is a test. Nothing is charged and no stay is reserved.
        </strong>{" "}
        We may get in touch about the dates you pick.
      </p>
      <p>
        Would you like to stay with us?{" "}
        <Link href={enquiryPath}>Register your interest</Link>
        {whatsappLink && (
          <>
            {" "}
            or <a href={whatsappLink}>message us on WhatsApp</a>
          </>
        )}
        .
      </p>
    </div>
  );
}
