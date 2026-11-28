import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Phone } from "lucide-react";
import BlockRenderer, { CTAButton } from "@/components/BlockRenderer";
import FaqAccordion from "@/components/FaqAccordion";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import RevealOnScroll from "@/components/RevealOnScroll";
import ServiceAreaMap from "@/components/ServiceAreaMap";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import PageBlocks from "@/components/site/PageBlocks";
import LarryAside from "@/components/site/LarryAside";
import { getTopLevelPage, siteConfig, normalizeHref, metaDescription } from "@/lib/content";
import { routedPages, getPageByPath, getPageById, breadcrumbsFor, sitePages, type SitePage } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, webPageSchema, serviceSchema, faqSchema } from "@/lib/schema";

// Rotate Larry's photo in the sidebar by practice group so the pages do not all show the same picture.
const ASIDE_IMAGE_BY_GROUP: Record<string, string> = {
  MT: "/images/larry/larry-side.jpg",
  PI: "/images/larry/larry-portrait-2.jpg",
  MM: "/images/larry/larry-three-quarter.jpg",
  BI: "/images/larry/larry-three-quarter.jpg",
  EMP: "/images/larry/larry-buttoning.jpg",
  CR: "/images/larry/larry-standing.jpg",
  CD: "/images/larry/larry-hero.jpg",
};

const LEGAL_SLUGS = ["privacy-policy", "disclaimer", "terms-of-use", "accessibility", "sitemap"];

// Banner photos (existing practice-area imagery) for the pages that have one.
const PAGE_IMAGES: Record<string, { src: string; alt: string }> = {
  MT: { src: "/practice-areas/mass-torts.jpg", alt: "Gavel and legal documents for a mass tort case" },
  MM: { src: "/practice-areas/medical-malpractice.jpg", alt: "Doctor reviewing patient records" },
  BI: { src: "/practice-areas/birth-injury.jpg", alt: "A parent holding a newborn's hand" },
  CAR: { src: "/practice-areas/car-accidents.jpg", alt: "Car accident scene" },
  TRK: { src: "/practice-areas/truck-accidents.jpg", alt: "Commercial truck on a highway" },
  WD: { src: "/practice-areas/wrongful-death.jpg", alt: "Family comforting each other" },
  "PI-BI": { src: "/practice-areas/traumatic-brain-injury.jpg", alt: "Brain scan imaging" },
};

const LEGAL_SEO_TITLES: Record<string, string> = { accessibility: "Accessibility Statement", sitemap: "Site Map (HTML)" };

export function generateStaticParams() {
  return [
    ...routedPages.map((p) => ({ slug: p.path.replace(/^\//, "").split("/") })),
    ...LEGAL_SLUGS.map((s) => ({ slug: [s] })),
  ];
}

function pathFromSlug(slug: string[]) {
  return "/" + slug.join("/");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const path = pathFromSlug(slug);
  const page = getPageByPath(path);
  if (page && !page.id.startsWith("LG-")) {
    return pageMetadata({ title: page.seo.title, description: page.seo.description, path, noindex: page.noindex });
  }
  const legal = slug.length === 1 ? getTopLevelPage(slug[0]) : undefined;
  if (legal && LEGAL_SLUGS.includes(slug[0])) {
    return pageMetadata({ title: `${LEGAL_SEO_TITLES[slug[0]] ?? legal.title} | ${siteConfig.site_title}`, description: metaDescription(legal.blocks), path });
  }
  return { title: "Not found" };
}

export default async function SitePageRoute({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = pathFromSlug(slug);
  const page = getPageByPath(path);

  if (page && !page.id.startsWith("LG-")) return <ContentPage page={page} />;

  const legal = slug.length === 1 && LEGAL_SLUGS.includes(slug[0]) ? getTopLevelPage(slug[0]) : undefined;
  if (!legal) notFound();
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: legal.title, path }])} />
      <BlockRenderer blocks={legal.blocks} />
      {slug[0] === "sitemap" && <HtmlSitemap />}
    </div>
  );
}

function HtmlSitemap() {
  const groups = sitePages.filter((p) => p.parent === null && !p.id.startsWith("LG-") && p.id !== "HOME");
  const walk = (parent: string): SitePage[] => sitePages.filter((p) => p.parent === parent);
  const Branch = ({ p, depth }: { p: SitePage; depth: number }) => (
    <li>
      <Link href={p.path} className="text-body hover:text-white">
        {p.name}
      </Link>
      {walk(p.id).length > 0 && (
        <ul className="ml-4 mt-1 space-y-1 border-l border-hairline pl-4">
          {walk(p.id).map((c) => (
            <Branch key={c.id} p={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
  return (
    <ul className="mt-10 space-y-3 text-sm">
      <li>
        <Link href="/" className="text-body hover:text-white">
          Home
        </Link>
      </li>
      {groups.map((g) => (
        <Branch key={g.id} p={g} depth={0} />
      ))}
    </ul>
  );
}

function ContentPage({ page }: { page: SitePage }) {
  const trail = breadcrumbsFor(page);
  const isContact = page.id === "CONTACT";
  const isAbout = page.id === "ABOUT";
  const isHub = page.children.length > 0;
  const isPractice = page.path.startsWith("/practice-areas") && page.id !== "PA";
  const heroImage = PAGE_IMAGES[page.id];
  const group = trail.length > 3 ? trail[2].name : trail.length > 2 ? trail[1].name : undefined;

  // About: drop the casual photo into the story, after the first "Where He Comes From" section.
  const inserts: Record<number, React.ReactNode> = {};
  if (isAbout) {
    const at = page.blocks.findIndex((b) => b.type === "h2" && b.text.startsWith("Where He Comes From"));
    if (at >= 0) {
      inserts[at + 2] = (
        <RevealOnScroll className="my-4">
          <figure className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-gold/40">
            <Image
              src="/images/larry/larry-casual.jpg"
              alt="Larry F. Taylor, Jr. in a gray suit and bow tie, arms crossed, in front of a brick archway"
              width={1312}
              height={1312}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full object-cover"
            />
          </figure>
        </RevealOnScroll>
      );
    }
  }

  return (
    <>
      <JsonLd data={breadcrumbSchema(trail)} />
      <JsonLd data={webPageSchema({ name: page.seo.title, description: page.seo.description, path: page.path, isAbout })} />
      {isPractice && (
        <JsonLd data={serviceSchema({ name: page.h1, description: page.seo.description, path: page.path })} />
      )}
      {page.faqs.length > 0 && <JsonLd data={faqSchema(page.faqs)} />}

      <section className="border-b border-hairline bg-hero-gradient">
        <div className="mx-auto max-w-content px-6 py-12 sm:py-16">
          <Breadcrumbs trail={trail} />
          <div className={`grid gap-10 ${heroImage || isAbout || isContact ? "lg:grid-cols-[1.4fr_1fr] lg:items-center" : ""}`}>
            <div className="animate-fade-up">
              {group && <p className="eyebrow mb-2">{group}</p>}
              <h1 className="text-4xl font-bold text-white sm:text-5xl">{page.h1}</h1>
              {page.tagline && <p className="mt-3 text-xl font-semibold text-gold">{page.tagline}</p>}
              {page.status && (
                <p
                  className={`mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${
                    page.status.state === "closed"
                      ? "border-hairline bg-surface text-muted"
                      : "border-gold/50 bg-gold/10 text-gold"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${page.status.state === "closed" ? "bg-muted" : "bg-gold"}`}
                    aria-hidden
                  />
                  {page.status.state === "closed" ? "Closed to new cases" : "Currently reviewing cases"}
                </p>
              )}
              {page.status?.state === "closed" && <p className="mt-3 max-w-2xl text-body">{page.status.text}</p>}
              {page.answer && (
                <p className="mt-6 max-w-3xl border-l-2 border-gold pl-5 text-lg leading-relaxed text-white">{page.answer}</p>
              )}
              {!isContact && (
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <CTAButton text="Get a Free Case Review" link="/contact" />
                  <CTAButton text={`Call ${siteConfig.phone}`} link={siteConfig.phone_tel_link} />
                </div>
              )}
            </div>
            {isAbout && (
              <div className="mx-auto w-full max-w-sm">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gold/40">
                  <Image
                    src="/images/larry/larry-three-quarter.jpg"
                    alt="Portrait of Larry F. Taylor, Jr. in a burgundy three-piece suit and bow tie, turned slightly to the camera"
                    fill
                    priority
                    sizes="(min-width: 1024px) 380px, 90vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}
            {isContact && (
              <div className="mx-auto w-full max-w-sm">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gold/40">
                  <Image
                    src="/images/larry/larry-contact.jpg"
                    alt="Larry F. Taylor, Jr. standing with his hands behind his back, ready to listen"
                    fill
                    priority
                    sizes="(min-width: 1024px) 380px, 90vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}
            {!isAbout && !isContact && heroImage && (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-gold/30">
                <Image src={heroImage.src} alt={heroImage.alt} fill priority sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/70 via-transparent to-transparent" />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className={`mx-auto grid max-w-content gap-12 px-6 py-14 lg:py-20 ${isContact ? "" : "lg:grid-cols-[minmax(0,1fr)_320px]"}`}>
        <div className="min-w-0 space-y-12">
          {isContact && (
            <section className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
              {page.cta_heading && <h2 className="mb-4 text-2xl font-bold text-white">{page.cta_heading}</h2>}
              <ContactForm />
            </section>
          )}

          {page.id === "PA" && <ChildGrid page={page} />}

          {page.blocks.length > 0 && <PageBlocks blocks={page.blocks} inserts={inserts} />}

          {page.map && (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-hairline bg-surface">
              <ServiceAreaMap />
            </div>
          )}

          {isContact && (
            <ul className="space-y-2 text-body">
              <li>
                <a href={siteConfig.phone_tel_link} className="inline-flex items-center gap-2 hover:text-white">
                  <Phone className="h-4 w-4 text-gold" aria-hidden /> {siteConfig.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${siteConfig.email}`} className="hover:text-white">
                  {siteConfig.email}
                </a>
              </li>
              <li className="text-muted">{siteConfig.address}</li>
            </ul>
          )}

          {isHub && page.id !== "PA" && <ChildGrid page={page} />}

          {page.related.length > 0 && !isHub && (
            <section>
              <h2 className="text-xl font-bold text-white">Related pages</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {page.related.map((r) => (
                  <Link
                    key={r.href}
                    href={normalizeHref(r.href)}
                    className="rounded-full border border-hairline px-4 py-2 text-sm font-semibold text-body transition-colors hover:border-gold hover:text-white"
                  >
                    {getPageById(r.id)?.name ?? r.text}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {page.faqs.length > 0 && (
            <section>
              <h2 className="mb-5 text-2xl font-bold text-white sm:text-3xl">Frequently asked questions</h2>
              <FaqAccordion items={page.faqs} />
            </section>
          )}

          {page.sources && <p className="text-xs leading-relaxed text-muted">{page.sources}</p>}

          {!isContact && (
            <section className="rounded-2xl border border-gold/40 bg-surface px-6 py-10 text-center sm:px-8">
              <h2 className="text-2xl font-bold text-white">{page.cta_heading ?? "When you're ready, we're here to help."}</h2>
              <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <CTAButton text="Get a Free Case Review" link="/contact" />
                <CTAButton text={`Call ${siteConfig.phone}`} link={siteConfig.phone_tel_link} />
              </div>
            </section>
          )}

          {page.disclaimer && <p className="text-xs leading-relaxed text-muted">{page.disclaimer}</p>}
        </div>

        <div className={isContact ? "hidden" : "hidden lg:block"}>
          <LarryAside image={isAbout ? "/images/larry/larry-standing.jpg" : ASIDE_IMAGE_BY_GROUP[trail[2]?.path ? (getPageByPath(trail[2].path)?.id ?? "") : ""]} />
        </div>
      </div>
    </>
  );
}

function ChildGrid({ page }: { page: SitePage }) {
  const heading = page.id === "PA" ? null : "Explore this area";
  const sub = (id: string) => getPageById(id)?.children ?? [];
  // On the Practice Areas hub, the six group cards come from the workbook's tiles; elsewhere list the children.
  const cards =
    page.id === "PA" && page.cards.length
      ? page.cards.map((c) => ({ title: c.title, text: c.text, href: c.href, id: page.children.find((k) => k.href === c.href)?.id }))
      : page.children.map((c) => ({ title: c.title, text: undefined as string | undefined, href: c.href, id: c.id }));
  return (
    <section>
      {heading && <h2 className="text-2xl font-bold text-white sm:text-3xl">{heading}</h2>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={normalizeHref(c.href)}
            className="group flex flex-col rounded-2xl border border-gold/40 bg-surface p-6 transition-colors hover:border-gold"
          >
            <h3 className="font-bold text-white">{c.title}</h3>
            {c.text && <p className="mt-2 text-sm text-body">{c.text}</p>}
            {c.id && sub(c.id).length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {sub(c.id).slice(0, 6).map((k) => (
                  <li key={k.id} className="rounded-full border border-hairline px-2.5 py-1 text-xs text-muted">
                    {k.title}
                  </li>
                ))}
              </ul>
            )}
            <span className="mt-4 inline-block text-sm font-semibold text-gold">Learn more →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
