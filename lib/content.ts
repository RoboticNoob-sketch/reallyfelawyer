import type { Block, ContentPage } from "./types";

import topLevelJson from "@/content/top-level.json";
import designTokensJson from "@/content/design-tokens.json";
import formsJson from "@/content/forms.json";

// Site pages (home, about, practice areas, media, resources, contact...) are generated from the
// approved content workbook into content/site.json — see lib/site.ts. This file keeps the
// sitewide config, the carried-over legal pages and the navigation.
export const topLevelPages = topLevelJson as unknown as ContentPage[];
export const siteConfig = designTokensJson;
export const contactForm = formsJson.free_case_review_form;

// ---- Legal / top-level ----
export function getTopLevelPage(slug: string) {
  return topLevelPages.find((p) => p.slug === slug);
}

// ---- SEO helper ----
// Pulls the first `text` block as a meta description fallback, trimmed to a
// search-friendly length.
export function metaDescription(blocks: Block[], maxLength = 155): string {
  const first = blocks.find((b): b is Extract<Block, { type: "text" }> => b.type === "text");
  if (!first) return "";
  return first.text.length > maxLength
    ? `${first.text.slice(0, maxLength - 1).trimEnd()}…`
    : first.text;
}

// ---- Primary navigation ----
// Hand-built: nav labels are shorter than page titles, and the grouping follows the Site Map tab
// of the content workbook (Header / dropdown placements).
export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const practiceGroupNav = [
  { label: "Class Action & Mass Torts", href: "/practice-areas/class-action-mass-torts" },
  { label: "Personal Injury & Catastrophic Harm", href: "/practice-areas/personal-injury" },
  { label: "Medical Malpractice", href: "/practice-areas/medical-malpractice" },
  { label: "Employment & Labor Law", href: "/practice-areas/employment-labor-law" },
  { label: "Civil Rights & Institutional Litigation", href: "/practice-areas/civil-rights-institutional-litigation" },
  { label: "Criminal Defense & Corporate Disputes", href: "/practice-areas/criminal-defense-corporate-disputes" },
];

export const primaryNav: NavItem[] = [
  { label: "About", href: "/about" },
  {
    label: "Practice Areas",
    href: "/practice-areas",
    children: [...practiceGroupNav, { label: "View all practice areas", href: "/practice-areas" }],
  },
  {
    label: "Media",
    href: "/media",
    children: [
      { label: "White Papers", href: "/media/white-papers" },
      { label: "Podcast & Social Media", href: "/media/podcast" },
    ],
  },
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Resources & FAQs", href: "/resources" },
      { label: "Blog", href: "/blog" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "About",
    links: [
      { label: "About Larry", href: "/about" },
      { label: "Media", href: "/media" },
      { label: "White Papers", href: "/media/white-papers" },
      { label: "Podcast & Social Media", href: "/media/podcast" },
      { label: "Contact", href: "/contact" },
    ],
  },
  { title: "Practice Areas", links: practiceGroupNav },
  {
    title: "Resources",
    links: [
      { label: "Resources & FAQs", href: "/resources" },
      { label: "Blog", href: "/blog" },
      { label: "Car Accidents", href: "/practice-areas/personal-injury/car-accidents" },
      { label: "Truck Accidents", href: "/practice-areas/personal-injury/truck-accidents" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Disclaimer", href: "/disclaimer" },
      { label: "Terms of Use", href: "/terms-of-use" },
      { label: "Accessibility", href: "/accessibility" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
];

// ---- Link normalization ----
// Internal links from the legacy content carry trailing slashes; strip once here.
export function normalizeHref(href: string): string {
  if (href === "/") return href;
  if (href.startsWith("/") && href.endsWith("/")) {
    return href.slice(0, -1);
  }
  return href;
}
