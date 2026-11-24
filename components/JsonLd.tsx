// Renders a single JSON-LD <script> tag. Server component — safe to drop into any
// layout/page. `dangerouslySetInnerHTML` is required by Next.js for inline JSON-LD;
// the data here is always our own serialized objects (never raw user input), so
// there's no injection risk.
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
