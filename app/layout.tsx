import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CaseReviewPopup from "@/components/CaseReviewPopup";
import FloatingResourceWidget from "@/components/FloatingResourceWidget";
import MobileCtaBar from "@/components/MobileCtaBar";
import { siteConfig } from "@/lib/content";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { organizationSchema, websiteSchema, personSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const DEFAULT_TITLE = `${siteConfig.site_title} — Birth Injury, Malpractice & Accident Attorney`;
const DEFAULT_DESCRIPTION =
  "Trial attorney Larry F. Taylor, Jr. represents families in birth injury, medical malpractice, mass torts, traumatic brain injury and accident cases across TX, OK, NM & AZ. No fee unless we win.";

const rootDefaults = pageMetadata({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: "/" });

export const metadata: Metadata = {
  ...rootDefaults,
  // Resolves relative OG/Twitter image URLs and provides a base for canonical URLs. Points at
  // the current staging deployment via lib/seo.ts's SITE_URL — swap the NEXT_PUBLIC_SITE_URL
  // env var to the real production domain when one is confirmed, no code change needed.
  metadataBase: new URL(SITE_URL),
  // Overrides the plain string `title` that pageMetadata() returns: this lets pages that only
  // set a short title (e.g. "Cerebral Palsy") still get branded in browser tabs/SERPs as
  // "Cerebral Palsy | RealLyfe Lawyer" instead of the bare string.
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${siteConfig.site_title}`,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="relative">
        {/* Sitewide structured data: LegalService (who we are), Person (Larry F.
            Taylor, Jr., with the RealLyfe Lawyer persona as alternateName — the
            disambiguation signal that separates him from unrelated people sharing
            his name) + WebSite. Rendered once here so every route gets it without
            per-page boilerplate. Per-page BreadcrumbList schema is added
            separately on individual pages. */}
        <JsonLd data={organizationSchema()} />
        <JsonLd data={personSchema()} />
        <JsonLd data={websiteSchema()} />
        {/* Purple-to-black glow at the top of every page, matching the homepage
            hero — sits behind the content; any section with its own background
            (cards, the hero/stat-bar gradients) simply paints over it, and it
            resolves to the same black as the page background so there's no
            visible seam once it fades out. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-hero-gradient" />
        <Header />
        <main>{children}</main>
        <Footer />
        <CaseReviewPopup />
        <FloatingResourceWidget />
        <MobileCtaBar />
      </body>
    </html>
  );
}
