import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Petrona } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { MobileCta } from "@/components/mobile-cta";
import { SweepShapes } from "@/components/photo";
import { apartment } from "@/content/homes";
import { site } from "@/content/site";
import { isIndexable, siteUrl } from "@/lib/site-url";
import "./globals.css";

const display = Petrona({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const title = "Freyja Living | Workcation Homes for Women in Siolim, Goa";
const description =
  "Thoughtfully serviced homes for women who want to live, work and explore on their own terms. Reserve a bed, a room or a whole home. Opening in Siolim, Goa, from " +
  `${apartment.opening.month}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Freyja Living" },
  description,
  openGraph: {
    siteName: site.name,
    locale: "en_IN",
    type: "website",
    url: "./",
  },
  twitter: { card: "summary_large_image" },
  robots: isIndexable ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f4efe9" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SweepShapes />
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <MobileCta />
      </body>
    </html>
  );
}
