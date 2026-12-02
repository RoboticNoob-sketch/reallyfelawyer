import Image from "next/image";

const ITEMS = [
  {
    src: "/images/larry/press-abc.jpg",
    label: "ABC News Live",
    alt: "Larry F. Taylor, Jr. on an ABC News Live special report",
    position: "object-center",
  },
  {
    src: "/images/larry/press-fox4.jpg",
    label: "FOX 4",
    alt: "Larry F. Taylor, Jr. interviewed by FOX 4 about the Driver Responsibility Program",
    position: "object-center",
  },
  {
    src: "/images/larry/press-reporters.jpg",
    label: "Speaking with reporters",
    alt: "Larry F. Taylor, Jr. speaking with reporters, microphones pointed toward him",
    position: "object-[50%_36%]",
  },
];

export default function NewsStrip({ heading, intro }: { heading?: string; intro?: string }) {
  return (
    <div>
      {heading && <h2 className="text-3xl font-bold text-white sm:text-4xl">{heading}</h2>}
      {intro && <p className="mt-3 text-body">{intro}</p>}
      <ul className="mt-6 grid gap-5 sm:grid-cols-3">
        {ITEMS.map((i) => (
          <li key={i.src} className="overflow-hidden rounded-2xl border border-gold/30 bg-surface">
            <div className="relative aspect-[4/3]">
              <Image src={i.src} alt={i.alt} fill sizes="(min-width: 1024px) 360px, 90vw" className={`object-cover ${i.position}`} />
            </div>
            <p className="px-4 py-3 text-sm font-semibold text-gold">{i.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
