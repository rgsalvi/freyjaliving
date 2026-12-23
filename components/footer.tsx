import Image from "next/image";
import Link from "next/link";
import { nav, site, whatsappLink } from "@/content/site";
import lockup from "@/public/brand/lockup.png";

const policies = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Booking terms" },
  { href: "/cancellation-and-house-rules", label: "Cancellation and house rules" },
  { href: "/photo-credits", label: "Photo credits" },
];

export function Footer() {
  const { email, instagram } = site.contact;
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <Image
          src={lockup}
          alt="Freyja Living"
          className="footer-logo"
          unoptimized
        />
        <nav aria-label="Footer">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <ul>
            <li>
              <Link href="/book">{site.cta}</Link>
            </li>
            <li>
              <Link href="/contact">Talk to us</Link>
            </li>
            {email && (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {whatsappLink && (
              <li>
                <a href={whatsappLink}>WhatsApp</a>
              </li>
            )}
            {instagram && (
              <li>
                <a href={instagram}>Instagram</a>
              </li>
            )}
          </ul>
          <ul>
            {policies.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="wrap footer-note">
        Photographs on this site show moments we love. They are not pictures of
        our homes, team or guests.
      </p>
    </footer>
  );
}
