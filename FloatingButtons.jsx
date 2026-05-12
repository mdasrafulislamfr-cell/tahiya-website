import { MessageCircle, Facebook } from "lucide-react";
import { BRAND, waLink, orderText } from "../lib/contact";

export default function FloatingButtons() {
  return (
    <>
      {/* WhatsApp — bottom right */}
      <a
        href={waLink(orderText("toys"))}
        target="_blank"
        rel="noreferrer"
        data-testid="float-whatsapp"
        aria-label="Chat on WhatsApp"
        className="group fixed bottom-5 right-4 md:bottom-6 md:right-6 z-50 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white rounded-full pl-4 pr-5 py-3 shadow-[0_10px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_14px_35px_rgba(37,211,102,0.55)] hover:-translate-y-0.5 transition-all"
      >
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping opacity-40" />
        <MessageCircle className="h-5 w-5 relative" />
        <span className="hidden sm:inline relative font-heading font-semibold text-sm">
          WhatsApp
        </span>
      </a>

      {/* Messenger — bottom left, raised on mobile so footer remains accessible */}
      <a
        href={BRAND.messengerUrl}
        target="_blank"
        rel="noreferrer"
        data-testid="float-messenger"
        aria-label="Message on Facebook Messenger"
        className="fixed bottom-5 left-4 md:bottom-6 md:left-6 z-50 inline-flex items-center gap-2 bg-[#0084FF] hover:bg-[#006bdc] text-white rounded-full pl-4 pr-5 py-3 shadow-[0_10px_25px_rgba(0,132,255,0.45)] hover:shadow-[0_14px_35px_rgba(0,132,255,0.55)] hover:-translate-y-0.5 transition-all"
      >
        <Facebook className="h-5 w-5" />
        <span className="hidden sm:inline font-heading font-semibold text-sm">Messenger</span>
      </a>
    </>
  );
}
