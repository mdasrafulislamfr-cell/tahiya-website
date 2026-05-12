import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Facebook, Send } from "lucide-react";
import { BRAND, waLink, orderText } from "../lib/contact";
import { toast } from "sonner";

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error("Please add your name and a quick message.");
      return;
    }
    const text = `Hi Tahiya KidoMart!\n\nName: ${form.name}\nPhone: ${form.phone || "—"}\n\n${form.message}`;
    window.open(waLink(text), "_blank", "noopener,noreferrer");
    toast.success("Opening WhatsApp with your message…");
    setForm({ name: "", phone: "", message: "" });
  };

  return (
    <section
      id="contact"
      data-testid="contact-section"
      className="relative py-16 md:py-24 bg-brand-lavender/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
            Get In Touch
          </p>
          <h2 className="mt-3 font-heading font-bold text-3xl md:text-4xl lg:text-5xl">
            We'd love to{" "}
            <span className="text-brand-purple">hear from you</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-foreground/70">
            Order, ask questions, or just say hi — we usually reply within minutes on WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Info card */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 shadow-soft border-2 border-primary/5 flex flex-col">
            <h3 className="font-heading font-bold text-2xl">Reach us directly</h3>
            <p className="text-sm text-foreground/70 mt-1">
              Choose your favourite channel — we're listening.
            </p>

            <div className="mt-6 space-y-4">
              <a
                href={`tel:${BRAND.phoneIntl}`}
                data-testid="contact-phone"
                className="flex items-center gap-4 p-4 rounded-2xl bg-brand-cream hover:bg-secondary/20 transition group"
              >
                <span className="h-11 w-11 rounded-2xl bg-secondary/30 grid place-items-center text-brand-orange">
                  <Phone className="h-5 w-5" />
                </span>
                <span>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Phone</p>
                  <p className="font-heading font-bold text-base">{BRAND.phone}</p>
                </span>
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                data-testid="contact-email"
                className="flex items-center gap-4 p-4 rounded-2xl bg-primary/5 hover:bg-primary/10 transition"
              >
                <span className="h-11 w-11 rounded-2xl bg-primary/15 grid place-items-center text-brand-purple">
                  <Mail className="h-5 w-5" />
                </span>
                <span>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</p>
                  <p className="font-heading font-bold text-base break-all">{BRAND.email}</p>
                </span>
              </a>
              <div
                data-testid="contact-address"
                className="flex items-center gap-4 p-4 rounded-2xl bg-brand-pink/15"
              >
                <span className="h-11 w-11 rounded-2xl bg-brand-pink/25 grid place-items-center text-pink-600">
                  <MapPin className="h-5 w-5" />
                </span>
                <span>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Address</p>
                  <p className="font-heading font-bold text-base">{BRAND.address}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Service: {BRAND.serviceArea}</p>
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <a
                href={waLink(orderText("toys from your shop"))}
                target="_blank"
                rel="noreferrer"
                data-testid="contact-whatsapp-cta"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-4 py-3 text-sm shadow-soft transition"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <a
                href={BRAND.facebookUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="contact-facebook-cta"
                className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1463cc] text-white font-heading font-semibold rounded-full px-4 py-3 text-sm shadow-soft transition"
              >
                <Facebook className="h-4 w-4" /> Facebook
              </a>
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            data-testid="contact-form"
            className="lg:col-span-3 bg-white rounded-3xl p-6 md:p-8 shadow-soft border-2 border-primary/5"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Your Name
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aisha Rahman"
                  data-testid="contact-input-name"
                  className="mt-1.5 w-full rounded-2xl border-2 border-primary/15 bg-white px-4 py-3 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Phone (optional)
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. 017XXXXXXXX"
                  data-testid="contact-input-phone"
                  className="mt-1.5 w-full rounded-2xl border-2 border-primary/15 bg-white px-4 py-3 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition"
                />
              </label>
            </div>
            <label className="block mt-4">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Your Message
              </span>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what you're looking for — age of your child, budget, anything!"
                data-testid="contact-input-message"
                className="mt-1.5 w-full rounded-2xl border-2 border-primary/15 bg-white px-4 py-3 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition resize-none"
              />
            </label>
            <button
              type="submit"
              data-testid="contact-submit"
              className="mt-5 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-7 py-3.5 text-sm shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
            >
              <Send className="h-4 w-4" />
              Send via WhatsApp
            </button>
            <p className="text-xs text-muted-foreground mt-3">
              By submitting you'll be redirected to WhatsApp with your message pre-filled. No data is stored.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
