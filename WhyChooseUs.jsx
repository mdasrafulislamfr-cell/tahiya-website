import { ShieldCheck, Truck, Heart, Tag, Brain, Headphones } from "lucide-react";

const FEATURES = [
  { icon: ShieldCheck, title: "Safe & Child-Friendly", text: "Non-toxic, BPA-free, and built to last messy little hands.", color: "from-brand-mint/20 to-brand-mint/5", iconColor: "text-emerald-600" },
  { icon: Truck, title: "Fast Delivery", text: "We deliver all over Bangladesh — fast, careful, and tracked.", color: "from-secondary/25 to-secondary/5", iconColor: "text-brand-orange" },
  { icon: Heart, title: "Trusted by Parents", text: "1,000+ caring families already shop with Tahiya KidoMart.", color: "from-brand-pink/30 to-brand-pink/5", iconColor: "text-pink-600" },
  { icon: Tag, title: "Affordable Prices", text: "Honest pricing with regular bundle deals for siblings.", color: "from-primary/20 to-primary/5", iconColor: "text-brand-purple" },
  { icon: Brain, title: "Smart Learning Through Play", text: "Each toy is hand-picked to grow real cognitive skills.", color: "from-brand-sky/25 to-brand-sky/5", iconColor: "text-sky-600" },
  { icon: Headphones, title: "Friendly Customer Support", text: "Real humans on WhatsApp, ready to help 7 days a week.", color: "from-secondary/20 to-secondary/5", iconColor: "text-brand-orange" },
];

export default function WhyChooseUs() {
  return (
    <section
      id="why"
      data-testid="why-section"
      className="relative py-16 md:py-24 bg-gradient-to-b from-white via-brand-lavender/40 to-white overflow-hidden"
    >
      <div className="absolute inset-0 bg-grid-soft opacity-50 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
            Why Tahiya KidoMart
          </p>
          <h2 className="mt-3 font-heading font-bold text-3xl md:text-4xl lg:text-5xl">
            Six reasons parents{" "}
            <span className="text-brand-purple">love us</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-foreground/70">
            We obsess over the little details so playtime is always safe, joyful and meaningful.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              data-testid={`feature-${i}`}
              className="group bg-white rounded-3xl p-6 md:p-7 shadow-soft border-2 border-transparent hover:border-primary/20 hover:-translate-y-1 transition-all"
            >
              <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${f.color} grid place-items-center mb-5 group-hover:scale-110 transition`}>
                <f.icon className={`h-7 w-7 ${f.iconColor}`} />
              </div>
              <h3 className="font-heading font-bold text-lg md:text-xl">{f.title}</h3>
              <p className="mt-2 text-sm md:text-base text-foreground/70">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
