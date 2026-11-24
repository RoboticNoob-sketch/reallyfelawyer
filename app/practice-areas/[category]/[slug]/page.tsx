import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlockRenderer from "@/components/BlockRenderer";
import JsonLd from "@/components/JsonLd";
import {
  practiceAreaCategories,
  getPracticeAreaCategory,
  getPracticeAreaChild,
  metaDescription,
} from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

export function generateStaticParams() {
  return practiceAreaCategories.flatMap((category) =>
    category.children.map((child) => ({
      category: category.slug,
      slug: child.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const child = getPracticeAreaChild(category, slug);
  return child
    ? pageMetadata({
        title: child.title,
        description: metaDescription(child.blocks),
        path: `/practice-areas/${category}/${slug}`,
      })
    : { title: "Not found" };
}

export default async function PracticeAreaChildPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const child = getPracticeAreaChild(category, slug);
  if (!child) notFound();
  const categoryNode = getPracticeAreaCategory(category);

  return (
    <div className="mx-auto max-w-content px-6 py-16">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Practice Areas", path: "/practice-areas" },
          ...(categoryNode
            ? [{ name: categoryNode.title, path: `/practice-areas/${category}` }]
            : []),
          { name: child.title, path: `/practice-areas/${category}/${slug}` },
        ])}
      />
      <BlockRenderer blocks={child.blocks} />
    </div>
  );
}
