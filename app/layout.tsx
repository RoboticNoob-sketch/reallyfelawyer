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

const DEFAULT_TITLE = "Larry F. Taylor, Jr. | RealLyfe Lawyer Trial Attorney";
const DEFAULT_DESCRIPTION =
  "Larry F. Taylor, Jr., the RealLyfe Lawyer, is a trial attorney with a national practice for mass torts, injury, malpractice, employment and civil rights.";

const rootDefaults = pageMetadata({ title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, path: "/" });

export const metadata: Metadata = {
  ...rootDefaults,
  // Resolves relative OG/Twitter image URLs and provides a base for canonical URLs. Points at
  // the current staging deployment via lib/seo.ts's SITE_URL — swap the NEXT_PUBLIC_SITE_URL
  // env var to the real production domain when one is confirmed, no code change needed.
  metadataBase: new URL(SITE_URL),
  // Page titles are written in full (e.g. "Hair Relaxer Cancer Lawsuit Attorney | Larry F. Taylor, Jr.")
  // in the content workbook, so no template suffix is added here.
  title: DEFAULT_TITLE,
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
