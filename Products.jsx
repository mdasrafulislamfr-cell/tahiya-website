import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, Tag, Sparkles, ShoppingBag, Check, Plus, Pencil } from "lucide-react";
import { CATEGORIES, formatBDT } from "../data/products";
import { waLink, orderText } from "../lib/contact";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import api from "../lib/api";
import ProductFormModal from "./ProductFormModal";

const BADGE_COLOR = {
  Educational: "bg-primary/15 text-brand-purple",
  Montessori: "bg-brand-mint/20 text-emerald-700",
  Wooden: "bg-secondary/25 text-brand-orange",
  Puzzle: "bg-brand-pink/25 text-pink-700",
  Baby: "bg-brand-sky/20 text-sky-700",
  STEM: "bg-primary/15 text-brand-purple",
  "Combo Offer": "bg-brand-orange text-white",
};

export default function Products() {
  const [active, setActive] = useState("all");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { addItem, openCart, items } = useCart();
  const { isAdmin } = useAuth();

  // Map server fields to UI-friendly object
  const normalize = (p) => ({
    id: p.product_id,
    product_id: p.product_id,
    name: p.name,
    desc: p.desc,
    price: p.price,
    category: p.category,
    badge: p.badge,
    isFeatured: p.is_featured,
    is_featured: p.is_featured,
    image: p.image,
  });

  const fetchProducts = useCallback(async () => {
    try {
      const { data } = await api.get("/products");
      setProducts((data || []).map(normalize));
    } catch (e) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const inCart = (id) => items.some((i) => i.id === id);
  const handleAdd = (p) => {
    addItem(p, 1);
    toast.success(`${p.name} added to cart`, {
      action: { label: "View Cart", onClick: openCart },
    });
  };

  const handleSaved = (saved) => {
    const ns = normalize(saved);
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.product_id === ns.product_id);
      if (idx === -1) return [ns, ...prev];
      const copy = [...prev];
      copy[idx] = ns;
      return copy;
    });
  };
  const handleDeleted = (id) => setProducts((prev) => prev.filter((p) => p.product_id !== id));

  const filtered = useMemo(() => {
    if (active === "all") return products;
    return products.filter((p) => p.category === active);
  }, [active, products]);

  return (
    <section id="products" data-testid="products-section" className="relative py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
            Our Toy Catalog
          </p>
          <h2 className="mt-3 font-heading font-bold text-3xl md:text-4xl lg:text-5xl">
            Shop By <span className="text-brand-purple">Category</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-foreground/70">
            Tap a category, find the perfect toy, and order in seconds via WhatsApp.
          </p>
          {isAdmin && (
            <button
              onClick={() => { setEditing(null); setModalOpen(true); }}
              data-testid="admin-add-product"
              className="mt-5 inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white font-heading font-semibold rounded-full px-5 py-2.5 text-sm shadow-soft transition"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          )}
        </div>

        {/* Filter pills */}
        <div className="mt-8 md:mt-10 -mx-4 px-4 overflow-x-auto no-scrollbar">
          <div data-testid="category-filter" className="flex gap-2 md:gap-3 justify-start md:justify-center min-w-max">
            {CATEGORIES.map((c) => {
              const isActiveBtn = active === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  data-testid={`filter-${c.id}`}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-heading font-semibold transition-all border-2 ${
                    isActiveBtn
                      ? "bg-primary text-white border-primary shadow-soft"
                      : "bg-white text-foreground/80 border-primary/15 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
          {loading ? (
            <p className="col-span-full text-center text-foreground/50">Loading toys…</p>
          ) : filtered.map((p) => (
            <article
              key={p.id}
              data-testid={`product-card-${p.id}`}
              className={`group bg-white rounded-3xl shadow-soft overflow-hidden hover:-translate-y-1 hover:shadow-hover transition-all flex flex-col border-2 ${
                p.isFeatured ? "border-brand-orange/60 ring-4 ring-brand-orange/15" : "border-primary/5 hover:border-primary/25"
              }`}
            >
              <div className="relative aspect-square overflow-hidden bg-brand-lavender">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span
                  className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${BADGE_COLOR[p.badge] || "bg-primary/10 text-primary"}`}
                >
                  <Tag className="h-3 w-3" />
                  {p.badge}
                </span>
                {p.isFeatured && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-brand-orange text-white px-3 py-1 text-[11px] font-bold shadow-soft animate-pulse">
                    <Sparkles className="h-3 w-3" /> Best Deal
                  </span>
                )}
                {isAdmin && (
                  <button
                    onClick={() => { setEditing(p); setModalOpen(true); }}
                    data-testid={`admin-edit-${p.id}`}
                    aria-label="Edit product"
                    className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-white text-brand-purple shadow-hover hover:bg-primary hover:text-white grid place-items-center transition"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="p-4 md:p-5 flex flex-col flex-1">
                <h3 className="font-heading font-bold text-lg leading-snug">{p.name}</h3>
                <p className="mt-1 text-sm text-foreground/70 line-clamp-2">{p.desc}</p>
                <div className="mt-4 flex items-center justify-between">
                  <p className="font-heading text-xl text-brand-purple font-bold">
                    ৳ {formatBDT(p.price)}
                  </p>
                  <span className="text-[11px] text-muted-foreground font-semibold">
                    + ৳70 Dhaka · ৳130 BD
                  </span>
                </div>
                <a
                  href={waLink(orderText(p.name))}
                  target="_blank"
                  rel="noreferrer"
                  data-testid={`order-whatsapp-${p.id}`}
                  className="mt-4 inline-flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft hover:shadow-hover transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order via WhatsApp
                </a>
                <button
                  onClick={() => handleAdd(p)}
                  data-testid={`add-to-cart-${p.id}`}
                  className={`mt-2 inline-flex items-center justify-center gap-2 w-full font-heading font-semibold rounded-full px-5 py-2.5 text-sm border-2 transition-all ${
                    inCart(p.id)
                      ? "bg-primary/10 text-brand-purple border-primary/30"
                      : "bg-white text-brand-purple border-primary/30 hover:bg-primary hover:text-white hover:border-primary"
                  }`}
                >
                  {inCart(p.id) ? (
                    <><Check className="h-4 w-4" /> In Cart</>
                  ) : (
                    <><ShoppingBag className="h-4 w-4" /> Add to Cart</>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <p className="text-center text-foreground/60 mt-10" data-testid="no-products-message">
            No products in this category yet — check back soon!
          </p>
        )}
      </div>

      <ProductFormModal
        open={modalOpen}
        mode={editing ? "edit" : "create"}
        product={editing}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
        onDeleted={handleDeleted}
      />
    </section>
  );
}
