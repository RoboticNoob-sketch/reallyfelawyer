import { Phone, MessageSquareText, FileText } from "lucide-react";
import { siteConfig } from "@/lib/content";

// Persistent tap-to-call + text + case-review bar for mobile — injury law leads
// convert heavily on mobile one-tap actions, and without this the only CTAs
// are in the hero, which scrolls out of view immediately. `sms:` is a real,
// native action (opens the phone's own messaging app) rather than a live-chat
// widget this site doesn't have. No client interactivity needed, so this
// stays a plain server component.
export default function MobileCtaBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-hairline bg-canvas/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <a
        href={siteConfig.phone_tel_link}
        className="flex flex-1 flex-col items-center justify-center gap-1 border-r border-hairline py-3 text-xs font-bold text-white"
      >
        <Phone className="h-4 w-4" strokeWidth={2} />
        Call
      </a>
      <a
        href={`sms:${siteConfig.phone_tel_link.replace("tel:", "")}`}
        className="flex flex-1 flex-col items-center justify-center gap-1 border-r border-hairline py-3 text-xs font-bold text-white"
      >
        <MessageSquareText className="h-4 w-4" strokeWidth={2} />
        Text Us
      </a>
      <a
        href="/contact"
        className="flex flex-1 flex-col items-center justify-center gap-1 bg-gold-gradient py-3 text-xs font-bold text-canvas"
      >
        <FileText className="h-4 w-4" strokeWidth={2} />
        Free Review
      </a>
    </div>
  );
}
