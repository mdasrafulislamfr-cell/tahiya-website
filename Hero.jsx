import { MessageCircle, Facebook, Star, Sparkles, Cloud } from "lucide-react";
import { BRAND, waLink, orderText } from "../lib/contact";

export default function Hero() {
  return (
    <section
      id="home"
      data-testid="hero-section"
      className="relative pt-28 md:pt-36 pb-16 md:pb-24 overflow-hidden bg-clouds"
    >
      {/* Decorative blobs */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute top-20 -right-24 w-80 h-80 bg-secondary/25 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-brand-pink/20 rounded-full blur-3xl" />

      {/* Floating icons */}
      <Star className="absolute top-24 left-8 md:left-24 h-5 w-5 md:h-6 md:w-6 text-secondary fill-secondary animate-float-y" />
      <Sparkles className="absolute top-40 right-10 md:right-32 h-5 w-5 md:h-7 md:w-7 text-primary animate-float-y-slow" />
      <Cloud className="absolute bottom-12 left-12 h-7 w-7 md:h-9 md:w-9 text-primary/30 animate-float-y" />
      <Star className="absolute bottom-24 right-1/4 h-4 w-4 text-brand-pink fill-brand-pink animate-float-y-slow" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
        <div className="text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-white/90 border-2 border-primary/15 rounded-full px-4 py-1.5 mb-6 shadow-soft">
            <span className="h-2 w-2 rounded-full bg-brand-mint animate-pulse" />
            <span className="text-xs md:text-sm font-bold text-primary-dark">
              Trusted by 1,000+ Happy Parents in Bangladesh
            </span>
          </div>

          <h1
            data-testid="hero-heading"
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-foreground"
          >
            Quality Toys for{" "}
            <span className="relative inline-block">
              <span className="text-brand-orange">Smart</span>
              <span className="absolute -bottom-1 left-0 right-0 h-2 bg-secondary/40 rounded-full -z-10" />
            </span>{" "}
            Little{" "}
            <span className="text-brand-purple">Learners</span>
          </h1>

          <p className="mt-5 md:mt-6 text-base md:text-lg text-foreground/70 max-w-xl mx-auto lg:mx-0">
            Safe, educational and crazy-fun toys delivered all over Bangladesh.
            Spark curiosity, build confidence, and watch your little one grow —
            one playful day at a time.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
            <a
              href={waLink(orderText("Tahiya KidoMart toys"))}
              target="_blank"
              rel="noreferrer"
              data-testid="hero-whatsapp-cta"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-7 py-4 text-base shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
            >
              <MessageCircle className="h-5 w-5" />
              Message on WhatsApp
            </a>
            <a
              href={BRAND.facebookUrl}
              target="_blank"
              rel="noreferrer"
              data-testid="hero-facebook-cta"
              className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1463cc] text-white font-heading font-semibold rounded-full px-7 py-4 text-base shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
            >
              <Facebook className="h-5 w-5" />
              Visit Facebook Page
            </a>
          </div>

          <div className="mt-8 flex items-center gap-6 justify-center lg:justify-start">
            <div className="flex -space-x-2">
              {["#FFB23F", "#9b87f5", "#FF99C8", "#06D6A0"].map((c, i) => (
                <span
                  key={i}
                  className="h-9 w-9 rounded-full border-2 border-white"
                  style={{ background: c }}
                />
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-secondary text-secondary" />
                ))}
              </div>
              <p className="text-xs md:text-sm text-foreground/70 font-semibold">
                4.9 / 5 from caring parents
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 md:-inset-10 bg-gradient-to-br from-primary/15 via-secondary/15 to-brand-pink/15 rounded-[3rem] blur-2xl" />
          <div className="relative animate-pop-in">
            <img
              src={BRAND.heroBanner}
              alt="Tahiya KidoMart — children playing with educational toys"
              className="relative rounded-[2rem] md:rounded-[2.5rem] shadow-hover w-full object-cover border-4 border-white"
              data-testid="hero-banner-image"
            />
            {/* Sticker badges */}
            <div className="absolute -top-4 -left-4 md:-top-6 md:-left-6 bg-white rounded-2xl shadow-soft px-3 py-2 md:px-4 md:py-3 rotate-[-8deg] border-2 border-secondary/30 animate-float-y">
              <p className="font-heading text-xs md:text-sm text-brand-orange font-bold">100% Safe</p>
              <p className="text-[10px] md:text-xs text-muted-foreground font-semibold">Kid-tested</p>
            </div>
            <div className="absolute -bottom-4 -right-4 md:-bottom-6 md:-right-6 bg-white rounded-2xl shadow-soft px-3 py-2 md:px-4 md:py-3 rotate-[6deg] border-2 border-primary/30 animate-float-y-slow">
              <p className="font-heading text-xs md:text-sm text-brand-purple font-bold">Fast Delivery</p>
              <p className="text-[10px] md:text-xs text-muted-foreground font-semibold">All Over BD</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
