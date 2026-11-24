import type { Metadata } from "next";
import { siteConfig } from "@/lib/content";

// Single source of truth for the site's canonical origin. `content/design-tokens.json`'s
// `site_url` still points at the old WordPress domain (reallyfelawyer.online) — do not use it
// for canonical/OG URLs. This env var makes swapping to the real production domain a one-line
// change (set NEXT_PUBLIC_SITE_URL in Vercel) instead of a find-and-replace across the codebase.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://reallyfelawyer.vercel.app";

const DEFAULT_OG_IMAGE = "/images/og-larry.jpg";

// Staging stays out of search results: only a non-vercel.app host is indexable
// (per the workbook's Dev Notes: noindex the whole staging host).
export const SITE_INDEXABLE = !new URL(SITE_URL).hostname.endsWith("vercel.app");

/**
 * Builds a page's Metadata object with canonical URL + Open Graph/Twitter Card metadata
 * layered on top of whatever title/description the page already computes. Every
 * `generateMetadata` in the app should route through this so canonical/OG coverage is
 * consistent instead of ad-hoc per route.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  noindex = false,
}: {
  title: string;
  description?: string;
  /** Path relative to site root, e.g. "/practice-areas/birth-injury/cerebral-palsy" */
  path: string;
  image?: string;
  /** Page-level noindex (e.g. thin placeholder pages) on top of the staging-wide rule. */
  noindex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;

  return {
    title,
    description,
    robots: !SITE_INDEXABLE || noindex ? { index: false, follow: true } : undefined,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.site_title,
      images: [{ url: image }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
