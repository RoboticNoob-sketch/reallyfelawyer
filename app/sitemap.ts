import type { MetadataRoute } from "next";
import { sitePages } from "@/lib/site";
import { SITE_URL } from "@/lib/seo";

// Every indexable page from the content workbook, plus Home and the legal pages.
// Pages marked "noindex until content is approved" stay out of the sitemap.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = sitePages
    .filter((p) => !p.noindex)
    .map((p) => ({ url: `${SITE_URL}${p.path === "/" ? "" : p.path}`, lastModified: now }));
  return pages;
}
