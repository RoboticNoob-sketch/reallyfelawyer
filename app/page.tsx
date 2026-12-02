import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Scale, Stethoscope, Briefcase, Landmark, Gavel, FlaskConical, PhoneCall, FileSearch, ListChecks, HandCoins, type LucideIcon } from "lucide-react";
import { CTAButton } from "@/components/BlockRenderer";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import PullQuote from "@/components/PullQuote";
import NewsStrip from "@/components/site/NewsStrip";
import RevealOnScroll from "@/components/RevealOnScroll";
import ServiceAreaMap from "@/components/ServiceAreaMap";
import { siteConfig, normalizeHref } from "@/lib/content";
import { homeContent as h } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { webPageSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({ title: h.seo.title, description: h.seo.description, path: "/" });

const TILE_ICONS: LucideIcon[] = [FlaskConical, Scale, Stethoscope, Briefcase, Landmark, Gavel];
const STEP_ICONS: LucideIcon[] = [PhoneCall, FileSearch, ListChecks, HandCoins];

export default function HomePage() {
  return (
    <>
      <JsonLd data={webPageSchema({ name: h.seo.title, description: h.seo.description, path: "/" })} />

      {/* Hero */}
      <section className="border-b border-hairline bg-hero-gradient">
        <div className="mx-auto max-w-content px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
            <div className="animate-fade-up text-center lg:text-left">
              <h1 className="text-5xl font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
                Larry F.
                <br />
                Taylor, Jr.
              </h1>
              <p className="mt-5 text-xl font-semibold text-gold sm:text-2xl">{h.tagline}</p>
              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <CTAButton text="Get a Free Case Review" link="/contact" />
                <CTAButton text={`Call ${siteConfig.phone}`} link={siteConfig.phone_tel_link} />
              </div>
            </div>
            <div className="animate-fade-up mx-auto w-full max-w-sm [animation-delay:150ms] lg:max-w-md">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-gold/40 shadow-[0_0_60px_rgba(212,175,55,0.15)]">
                <Image
                  src="/images/larry/larry-full.jpg"
                  alt="Larry F. Taylor, Jr., trial attorney, in a navy pinstripe three-piece suit with a red and blue bow tie"
                  fill
                  priority
                  sizes="(min-width: 1024px) 440px, 90vw"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/60 via-transparent to-transparent" />
              </div>
              <PullQuote attribution={`— ${h.quote.by}`} className="relative -mt-12 ml-4 mr-0 sm:-mt-14 sm:ml-8">
                <p className="text-base font-bold leading-snug sm:text-lg">{h.quote.text}</p>
              </PullQuote>
            </div>
          </div>
        </div>
      </section>

      {/* Credibility banner */}
      <section className="border-b border-hairline bg-stat-gradient">
        <div className="mx-auto grid max-w-content gap-8 px-6 py-10 sm:grid-cols-3 sm:divide-x sm:divide-gold/25 sm:py-12">
          {h.stats.map((s, i) => (
            <RevealOnScroll key={s.value} delayMs={i * 120} className="text-center sm:px-6 sm:text-left first:sm:pl-0">
              <p
                className={`font-extrabold text-gold [text-shadow:0_0_18px_rgba(212,175,55,0.55)] ${
                  s.value.length > 6 ? "text-3xl sm:text-4xl" : "text-5xl"
                }`}
              >
                {s.value}
              </p>
              <p className="mt-1 text-sm text-body">{s.label}</p>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-content space-y-20 px-6 py-16 sm:space-y-24 sm:py-20">
        {/* Meet Larry */}
        <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16">
          <RevealOnScroll className="relative mx-auto w-full max-w-sm lg:mx-0">
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gold/15 blur-2xl" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/40">
              <Image
                src="/images/larry/larry-headshot.jpg"
                alt="Larry F. Taylor, Jr. smiling in a navy pinstripe suit and red and blue bow tie"
                fill
                sizes="(min-width: 1024px) 420px, 90vw"
                className="object-cover object-top"
              />
            </div>
          </RevealOnScroll>
          <RevealOnScroll delayMs={120}>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{h.meet.h2}</h2>
            <p className="mt-5 text-lg leading-relaxed text-body">{h.meet.bio}</p>
            <div className="mt-7">
              <Link href="/about" className="inline-block rounded-full border border-gold/60 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold">
                Read Larry&rsquo;s full story
              </Link>
            </div>
          </RevealOnScroll>
        </section>

        {/* In the media */}
        <section>
          <NewsStrip heading="Larry F. Taylor, Jr. in the media" intro="A preview of where Larry has appeared. Everything is listed on the Media page." />
          <div className="mt-6">
            <Link href="/media" className="font-semibold text-gold hover:underline">
              See all media →
            </Link>
          </div>
        </section>

        {/* Practice areas */}
        <section>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{h.practice.h2}</h2>
            <p className="mt-4 text-body">{h.practice.intro}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {h.tiles.map((t, i) => {
              const Icon = TILE_ICONS[i];
              return (
                <RevealOnScroll key={t.href} delayMs={i * 80}>
                  <Link
                    href={normalizeHref(t.href)}
                    className="group flex h-full flex-col rounded-xl border border-gold/45 bg-surface p-7 transition-colors hover:border-gold"
                  >
                    {Icon && (
                      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-canvas text-gold transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-gold group-hover:shadow-[0_0_16px_rgba(212,175,55,0.45)]">
                        <Icon className="h-6 w-6" strokeWidth={1.75} />
                      </span>
                    )}
                    <h3 className="font-bold text-white">{t.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-body">{t.text}</p>
                    <span className="mt-4 inline-block text-sm font-semibold text-gold">Learn more →</span>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-surface p-5">
            <p className="font-semibold text-white">{h.strip}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/practice-areas" className="rounded-full border border-hairline px-5 py-2.5 text-sm font-bold text-white transition-colors hover:border-gold">
                View all practice areas
              </Link>
              <CTAButton text="Free Case Review" link="/contact" />
            </div>
          </div>
        </section>

        {/* How a free case review works */}
        <section id="how-it-works" className="scroll-mt-28">
          <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">{h.howitworks.h2}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {h.howitworks.steps.map((s, i) => {
              const Icon = STEP_ICONS[i];
              return (
                <RevealOnScroll key={s.n} delayMs={i * 120}>
                  <div className="group flex h-full flex-col rounded-2xl border border-hairline bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50">
                    <div className="flex items-center gap-3">
                      {Icon && (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-canvas text-gold">
                          <Icon className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                      )}
                      <span className="text-3xl font-bold text-gold">{s.n}</span>
                    </div>
                    <p className="mt-4 font-semibold text-white">{s.text}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* Who is the RealLyfe Lawyer? */}
        <section className="overflow-hidden rounded-3xl bg-[#F4EFF6]">
          <div className="grid items-center lg:grid-cols-[1.4fr_1fr]">
            <div className="p-8 sm:p-12">
              <h2 className="text-3xl font-bold text-[#3A1640] sm:text-4xl">{h.who.h2}</h2>
              <p className="mt-5 text-lg leading-relaxed text-[#2A2A2A]">{h.who.answer}</p>
              <Link href="/about" className="mt-7 inline-block rounded-full bg-[#3A1640] px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
                Read Larry&rsquo;s full story
              </Link>
            </div>
            <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px]">
              <Image
                src="/images/larry/larry-waist.jpg"
                alt="Larry F. Taylor, Jr. in a navy pinstripe three-piece suit with a pocket square"
                fill
                sizes="(min-width: 1024px) 400px, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </section>

        {/* National practice */}
        <section className="grid items-center gap-10 overflow-hidden rounded-3xl border border-hairline bg-hero-gradient p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{h.map.h2}</h2>
            <p className="mt-5 text-lg leading-relaxed text-body">{h.map.text}</p>
            <Link href="/about" className="mt-6 inline-block font-semibold text-gold hover:underline">
              Read Larry&rsquo;s story and credentials →
            </Link>
          </div>
          <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
            <ServiceAreaMap />
          </div>
        </section>

        {/* Form */}
        <section className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">{h.form.h2}</h2>
            <p className="mt-4 text-body">Case reviews are free and confidential. Tell us what happened and Larry&rsquo;s office will be in touch.</p>
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-2xl border border-gold/30 lg:block">
              <Image
                src="/images/larry/larry-landscape.jpg"
                alt="Larry F. Taylor, Jr. smiling, wearing glasses and a red and blue bow tie"
                fill
                sizes="520px"
                className="object-cover object-top"
              />
            </div>
          </div>
          <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
            <ContactForm />
          </div>
        </section>

        <p className="mx-auto max-w-3xl text-center text-xs leading-relaxed text-muted">{h.disclaimer}</p>
      </div>
    </>
  );
}
