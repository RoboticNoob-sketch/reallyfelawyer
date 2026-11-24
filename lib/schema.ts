import { siteConfig } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

// `siteConfig.address` is a single free-text string ("1200 Main Street, Unit 308,
// Dallas, TX 75202") rather than structured fields — parse it into PostalAddress
// parts on a best-effort basis rather than blocking schema on a content-model change.
function parseAddress(address: string) {
  const parts = address.split(",").map((p) => p.trim());
  const last = parts[parts.length - 1] ?? "";
  const [addressRegion, postalCode] = last.split(" ");
  const addressLocality = parts.length >= 2 ? parts[parts.length - 2] : "";
  const streetAddress = parts.slice(0, Math.max(parts.length - 2, 0)).join(", ");
  return { streetAddress, addressLocality, addressRegion, postalCode };
}

/**
 * Sitewide LegalService schema — describes the firm itself (name, contact info,
 * areas served, social profiles). Rendered once, in the root layout. Linked to
 * personSchema() via `founder` so search/AI engines connect the practice to the
 * named attorney rather than treating them as unrelated entities.
 */
export function organizationSchema() {
  const { streetAddress, addressLocality, addressRegion, postalCode } =
    parseAddress(siteConfig.address);

  return {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": `${SITE_URL}/#organization`,
    name: siteConfig.site_title,
    url: SITE_URL,
    telephone: siteConfig.phone_tel_link.replace(/^tel:/, ""),
    email: siteConfig.email,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality,
      addressRegion,
      postalCode,
      addressCountry: "US",
    },
    // National practice: do not list individual states (client direction, 10-28 call).
    areaServed: { "@type": "Country", name: "United States" },
    sameAs: Object.values(siteConfig.social),
    founder: { "@id": `${SITE_URL}/#person` },
  };
}

/**
 * Person schema for the attorney himself, with `alternateName` carrying his
 * social-media persona. This is the disambiguation signal search/AI engines use
 * to tell "Larry F. Taylor, the trial attorney also known as the RealLyfe Lawyer"
 * apart from unrelated people who share the name (politicians, doctors, etc.) —
 * rendered sitewide so every page reinforces the same entity.
 */
export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Larry F. Taylor, Jr.",
    alternateName: siteConfig.site_persona,
    jobTitle: "Trial Attorney",
    description:
      "Trial attorney with a national practice representing everyday people in mass tort, personal injury, medical malpractice, employment, civil rights and criminal defense cases.",
    url: `${SITE_URL}/about`,
    image: `${SITE_URL}/images/larry/larry-portrait.jpg`,
    worksFor: { "@id": `${SITE_URL}/#organization` },
    sameAs: Object.values(siteConfig.social),
  };
}

/**
 * Sitewide WebSite schema, linked to the LegalService via `publisher`. Rendered
 * once, in the root layout, alongside organizationSchema().
 */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: siteConfig.site_title,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/**
 * Per-page BreadcrumbList schema. `items` should start with Home and end with the
 * current page, e.g. [{name: "Home", path: "/"}, {name: "Practice Areas", path:
 * "/practice-areas"}, {name: "Birth Injury", path: "/practice-areas/birth-injury"}].
 */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

/** Per-page WebPage schema, tied to the sitewide Person (author) and WebSite. */
export function webPageSchema({
  name,
  description,
  path,
  isAbout = false,
}: {
  name: string;
  description?: string;
  path: string;
  isAbout?: boolean;
}) {
  return {
    "@context": "https://schema.org",
    "@type": isAbout ? "AboutPage" : "WebPage",
    "@id": `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
    author: { "@id": `${SITE_URL}/#person` },
  };
}

/** Service schema for practice-area pages, provided by the sitewide LegalService. */
export function serviceSchema({ name, description, path }: { name: string; description?: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    url: `${SITE_URL}${path}`,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "Country", name: "United States" },
  };
}

/** FAQPage schema. Only used where the same questions are visible on the page. */
export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}
