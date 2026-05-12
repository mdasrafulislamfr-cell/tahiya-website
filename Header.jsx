import { useState, useEffect, useRef } from "react";
import { Menu, X, MessageCircle, ShoppingBag, User as UserIcon, LogOut, ShieldCheck } from "lucide-react";
import { BRAND, waLink, orderText } from "../lib/contact";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { label: "Home", href: "#home" },
  { label: "Toys", href: "#products" },
  { label: "About", href: "#about" },
  { label: "Why Us", href: "#why" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const { count, openCart } = useCart();
  const { user, isAuthenticated, isAdmin, openLogin, openSignup, logout } = useAuth();
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const initials = (user?.name || user?.email || "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled ? "glass shadow-soft" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20">
        <a href="#home" data-testid="brand-logo-link" className="flex items-center gap-2 group">
          <img
            src={BRAND.logo}
            alt="Tahiya KidoMart"
            className="h-11 w-11 md:h-12 md:w-12 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/40 transition"
          />
          <div className="leading-tight">
            <p className="font-heading text-lg md:text-xl text-brand-purple font-bold">
              Tahiya <span className="text-brand-orange">KidoMart</span>
            </p>
            <p className="text-[11px] md:text-xs text-muted-foreground -mt-0.5 font-semibold tracking-wide">
              Learning Through Play
            </p>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-7">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              data-testid={`nav-${n.label.toLowerCase()}`}
              className="text-sm font-bold text-foreground/80 hover:text-primary transition relative after:absolute after:left-0 after:-bottom-1 after:h-[3px] after:rounded-full after:w-0 after:bg-primary hover:after:w-full after:transition-all"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setUserMenu((v) => !v)}
                data-testid="header-user-button"
                className="inline-flex items-center gap-2 rounded-full bg-primary/10 hover:bg-primary/20 transition pl-1 pr-3 py-1"
              >
                <span className="h-8 w-8 rounded-full bg-primary text-white text-xs font-heading font-bold grid place-items-center">
                  {initials}
                </span>
                <span className="hidden sm:inline text-xs font-bold text-brand-purple max-w-[110px] truncate">
                  {user?.name?.split(" ")[0] || "Account"}
                </span>
              </button>
              {userMenu && (
                <div
                  data-testid="header-user-menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border-2 border-primary/10 shadow-hover p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-primary/10 mb-1">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Signed in as</p>
                    <p className="font-heading font-bold text-sm leading-tight truncate" data-testid="header-user-email">{user.email}</p>
                    {isAdmin && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-brand-orange bg-secondary/20 rounded-full px-2 py-0.5">
                        <ShieldCheck className="h-3 w-3" /> Admin
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => { setUserMenu(false); logout(); }}
                    data-testid="header-logout"
                    className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 inline-flex items-center gap-2 transition"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={openLogin}
              data-testid="header-login-button"
              className="hidden sm:inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-heading font-bold text-brand-purple hover:bg-primary/10 transition"
            >
              <UserIcon className="h-4 w-4" /> Log in
            </button>
          )}

          <button
            onClick={openCart}
            data-testid="header-cart-button"
            aria-label={`Open cart (${count} items)`}
            className="relative inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span
                data-testid="header-cart-count"
                className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-brand-orange text-white text-[11px] font-heading font-bold grid place-items-center shadow-soft"
              >
                {count}
              </span>
            )}
          </button>
          <a
            href={waLink(orderText("any toy from your catalog"))}
            target="_blank"
            rel="noreferrer"
            data-testid="header-whatsapp-cta"
            className="hidden md:inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-5 py-2.5 text-sm shadow-soft hover:shadow-hover transition-all"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden glass border-t border-primary/10" data-testid="mobile-menu">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                data-testid={`mobile-nav-${n.label.toLowerCase()}`}
                className="px-4 py-3 rounded-2xl text-foreground/90 font-semibold hover:bg-primary/10 hover:text-primary transition"
              >
                {n.label}
              </a>
            ))}
            {!isAuthenticated && (
              <div className="grid grid-cols-2 gap-2 px-2 mt-2">
                <button onClick={() => { setOpen(false); openLogin(); }} data-testid="mobile-login" className="rounded-full border-2 border-primary/30 text-brand-purple font-heading font-bold py-3 text-sm">Log in</button>
                <button onClick={() => { setOpen(false); openSignup(); }} data-testid="mobile-signup" className="rounded-full bg-primary text-white font-heading font-bold py-3 text-sm">Sign up</button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
