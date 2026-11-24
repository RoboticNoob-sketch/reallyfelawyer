import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { siteConfig } from "@/lib/content";

export default function LarryAside({ image = "/images/larry/larry-portrait-2.jpg" }: { image?: string }) {
  return (
    <aside className="sticky top-24 overflow-hidden rounded-2xl border border-gold/40 bg-surface">
      <div className="relative aspect-[4/5] w-full">
        <Image
          src={image}
          alt="Larry F. Taylor, Jr., trial attorney and the RealLyfe Lawyer"
          fill
          sizes="(min-width: 1024px) 320px, 100vw"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
      </div>
      <div className="space-y-3 p-6 pt-2">
        <p className="text-lg font-bold text-white">Larry F. Taylor, Jr.</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-gold">The RealLyfe Lawyer</p>
        <p className="text-sm text-body">Trial attorney for everyday people. Free, confidential case review.</p>
        <Link
          href="/contact"
          className="block rounded-full bg-gold-gradient px-5 py-3 text-center text-sm font-bold text-canvas transition-opacity hover:opacity-90"
        >
          Get a Free Case Review
        </Link>
        <a
          href={siteConfig.phone_tel_link}
          className="flex items-center justify-center gap-2 rounded-full border border-hairline px-5 py-3 text-sm font-bold text-white transition-colors hover:border-gold"
        >
          <Phone className="h-4 w-4 text-gold" aria-hidden />
          {siteConfig.phone}
        </a>
      </div>
    </aside>
  );
}
