import { ShieldCheck, GraduationCap, Sparkles, Smile } from "lucide-react";
import { BRAND } from "../lib/contact";

const POINTS = [
  { icon: ShieldCheck, color: "text-brand-mint", bg: "bg-brand-mint/15", title: "Safe & Quality Toys", text: "Non-toxic, durable, and parent-approved materials." },
  { icon: GraduationCap, color: "text-brand-purple", bg: "bg-primary/15", title: "Educational First", text: "Designed to grow brains as much as smiles." },
  { icon: Sparkles, color: "text-brand-orange", bg: "bg-secondary/20", title: "Creative Play", text: "Open-ended toys that spark imagination." },
  { icon: Smile, color: "text-brand-pink", bg: "bg-brand-pink/20", title: "Happy Parents", text: "Loved by 1,000+ families across Bangladesh." },
];

export default function About() {
  return (
    <section id="about" data-testid="about-section" className="relative py-16 md:py-24 bg-brand-lavender/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-[2.5rem] blur-2xl" />
          <div className="relative aspect-square max-w-md mx-auto">
            <img
              src={BRAND.logo}
              alt="Tahiya KidoMart logo"
              className="relative w-full h-full object-contain drop-shadow-xl animate-float-y-slow"
            />
          </div>
        </div>
        <div>
          <p className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
            About Tahiya KidoMart
          </p>
          <h2 className="mt-3 font-heading font-bold text-3xl md:text-4xl lg:text-5xl text-foreground leading-tight">
            A toy shop where{" "}
            <span className="text-brand-purple">play meets purpose.</span>
          </h2>
          <p className="mt-5 text-base md:text-lg text-foreground/70">
            We hand-pick safe, fun, and educational toys for curious little minds across Bangladesh.
            From Montessori sets to STEM building blocks, every product is chosen to help your child
            <span className="font-semibold text-foreground"> learn through play</span> — at home, on
            holidays, and everywhere in between.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {POINTS.map((p) => (
              <div
                key={p.title}
                data-testid={`about-point-${p.title.toLowerCase().replace(/\s+/g, "-")}`}
                className="flex items-start gap-4 bg-white rounded-3xl p-4 shadow-soft border-2 border-transparent hover:border-primary/15 transition"
              >
                <div className={`shrink-0 h-12 w-12 rounded-2xl ${p.bg} grid place-items-center`}>
                  <p.icon className={`h-6 w-6 ${p.color}`} />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base">{p.title}</h3>
                  <p className="text-sm text-foreground/70 mt-0.5">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
