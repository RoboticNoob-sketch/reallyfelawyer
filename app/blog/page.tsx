import type { Metadata } from "next";
import BlockRenderer from "@/components/BlockRenderer";
import JsonLd from "@/components/JsonLd";
import { blogPage, metaDescription } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: blogPage.title,
  description: metaDescription(blogPage.blocks),
  path: "/blog",
});

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <div className="mx-auto max-w-content px-6 py-16">
        <BlockRenderer blocks={blogPage.blocks} />
      </div>
    </>
  );
}
