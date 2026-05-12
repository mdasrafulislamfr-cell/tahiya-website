import { Facebook, Mail, MapPin, MessageCircle, Phone, Heart } from "lucide-react";
import { BRAND, waLink } from "../lib/contact";

const QUICK = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Toys", href: "#products" },
  { label: "Why Us", href: "#why" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer data-testid="site-footer" className="relative bg-gradient-to-br from-[#2a1f4a] via-[#3d2c66] to-[#2a1f4a] text-white pt-16 pb-8 mt-8 overflow-hidden">
      <div className="absolute -top-32 -left-32 w-72 h-72 bg-secondary/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-primary/30 rounded-full blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <a href="#home" className="flex items-center gap-3">
              <img src={BRAND.logo} alt="Tahiya KidoMart" className="h-12 w-12 rounded-full bg-white p-1" />
              <div>
                <p className="font-heading font-bold text-lg leading-tight">
                  Tahiya <span className="text-secondary">KidoMart</span>
                </p>
                <p className="text-xs text-white/70 -mt-0.5">Learning Through Play</p>
              </div>
            </a>
            <p className="mt-4 text-sm text-white/75">
              Safe, educational and joyful toys for smart little learners — delivered all over Bangladesh.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {QUICK.map((q) => (
                <li key={q.href}>
                  <a
                    href={q.href}
                    data-testid={`footer-link-${q.label.toLowerCase()}`}
                    className="text-sm text-white/75 hover:text-secondary transition"
                  >
                    {q.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex gap-2 items-start">
                <Phone className="h-4 w-4 mt-0.5 text-secondary" /> {BRAND.phone}
              </li>
              <li className="flex gap-2 items-start">
                <Mail className="h-4 w-4 mt-0.5 text-secondary" /> <span className="break-all">{BRAND.email}</span>
              </li>
              <li className="flex gap-2 items-start">
                <MapPin className="h-4 w-4 mt-0.5 text-secondary" /> {BRAND.address}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-bold text-base mb-4">Follow Us</h4>
            <div className="flex gap-3">
              <a
                href={BRAND.facebookUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="footer-facebook"
                aria-label="Facebook"
                className="h-11 w-11 grid place-items-center rounded-2xl bg-white/10 hover:bg-[#1877F2] transition"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                data-testid="footer-whatsapp"
                aria-label="WhatsApp"
                className="h-11 w-11 grid place-items-center rounded-2xl bg-white/10 hover:bg-[#25D366] transition"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                data-testid="footer-email"
                aria-label="Email"
                className="h-11 w-11 grid place-items-center rounded-2xl bg-white/10 hover:bg-secondary transition"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
            <p className="mt-5 text-xs text-white/60">
              Service area: {BRAND.serviceArea}
            </p>
            <p className="mt-2 text-xs text-white/70">
              <span className="font-bold text-secondary">Delivery:</span> ৳70 inside Dhaka · ৳130 all over Bangladesh
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/60">
            © {new Date().getFullYear()} Tahiya KidoMart. All rights reserved.
          </p>
          <p className="text-xs text-white/60 inline-flex items-center gap-1.5">
            Made with <Heart className="h-3.5 w-3.5 fill-secondary text-secondary" /> in Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
