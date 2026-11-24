import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { PageBlock } from "@/lib/site";
import { normalizeHref } from "@/lib/content";

const HREF = (h: string) => (h.startsWith("/") ? normalizeHref(h) : h);

export default function PageBlocks({
  blocks,
  inserts = {},
}: {
  blocks: PageBlock[];
  /** Extra nodes rendered after the block at the given index (used for photos). */
  inserts?: Record<number, ReactNode>;
}) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => (
        <Fragment key={i}>
          <Block block={b} />
          {inserts[i]}
        </Fragment>
      ))}
    </div>
  );
}

function Block({ block }: { block: PageBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={block.id} className="scroll-mt-28 pt-6 text-2xl font-bold text-white sm:text-3xl">
          {block.text}
        </h2>
      );
    case "p":
      return <p className="text-base leading-relaxed text-body">{block.text}</p>;
    case "list":
      return (
        <ul className="space-y-2.5">
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-base leading-relaxed text-body">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
              {it.href ? (
                <Link href={HREF(it.href)} className="font-semibold text-white underline decoration-gold/50 underline-offset-4 transition-colors hover:text-gold">
                  {it.text}
                </Link>
              ) : (
                <span>{it.text}</span>
              )}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-hairline">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead className="bg-surface text-white">
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-hairline align-top text-body">
                  {row.map((cell, c) => (
                    <td key={c} className={`px-4 py-3 ${c === 0 ? "font-semibold text-white" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return (
        <blockquote className="rounded-2xl border border-gold/30 bg-surface p-6 text-lg font-medium italic leading-relaxed text-white">
          {block.text}
        </blockquote>
      );
    case "steps":
      return (
        <ol className="grid gap-4 sm:grid-cols-2">
          {block.items.map((s) => (
            <li key={s.n} className="flex gap-4 rounded-2xl border border-hairline bg-surface p-5">
              <span className="text-2xl font-bold text-gold">{s.n}</span>
              <span className="text-body">{s.text}</span>
            </li>
          ))}
        </ol>
      );
    case "strip":
      return (
        <Link
          href={HREF(block.href)}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-surface p-5 text-white transition-colors hover:border-gold"
        >
          <span className="font-semibold">{block.text}</span>
          <ArrowRight className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      );
    case "link":
      return (
        <p>
          <Link href={HREF(block.href)} className="inline-flex items-center gap-2 font-semibold text-gold hover:underline">
            {block.text}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </p>
      );
    case "links":
      return (
        <div className="flex flex-wrap gap-2">
          {block.items.map((l) => (
            <Link key={l.href} href={HREF(l.href)} className="rounded-full border border-hairline px-4 py-2 text-sm font-semibold text-body transition-colors hover:border-gold hover:text-white">
              {l.text}
            </Link>
          ))}
        </div>
      );
  }
}
