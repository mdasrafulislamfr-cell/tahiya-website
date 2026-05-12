import { useEffect, useState } from "react";
import { X, ImageIcon, Tag, DollarSign, FileText, Sparkles, Trash2 } from "lucide-react";
import api from "../lib/api";
import { toast } from "sonner";

const CATEGORY_OPTIONS = [
  { id: "educational", label: "Educational" },
  { id: "puzzle", label: "Puzzle Games" },
  { id: "baby", label: "Baby Toys" },
  { id: "stem", label: "STEM Learning" },
];

const BADGE_OPTIONS = ["Combo Offer", "Educational", "Puzzle", "Baby", "STEM", "Wooden", "Montessori"];

const EMPTY = {
  name: "",
  desc: "",
  price: 0,
  category: "educational",
  badge: "Educational",
  is_featured: false,
  image: "",
};

export default function ProductFormModal({ open, mode, product, onClose, onSaved, onDeleted }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(product ? {
        name: product.name,
        desc: product.desc,
        price: product.price,
        category: product.category,
        badge: product.badge,
        is_featured: !!product.is_featured,
        image: product.image,
      } : EMPTY);
      setConfirmDel(false);
    }
  }, [open, product]);

  if (!open) return null;

  const isEdit = mode === "edit";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) return toast.error("Name is too short.");
    if (!form.desc.trim() || form.desc.trim().length < 4) return toast.error("Add a short description.");
    if (!form.image.trim()) return toast.error("Add an image URL.");
    if (!(Number(form.price) > 0)) return toast.error("Price must be greater than 0.");

    setSubmitting(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (isEdit) {
        const { data } = await api.patch(`/products/${product.product_id}`, payload);
        toast.success("Product updated.");
        onSaved?.(data);
      } else {
        const { data } = await api.post("/products", payload);
        toast.success("Product added.");
        onSaved?.(data);
      }
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to save.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDel) { setConfirmDel(true); setTimeout(() => setConfirmDel(false), 4000); return; }
    setSubmitting(true);
    try {
      await api.delete(`/products/${product.product_id}`);
      toast.success("Product deleted.");
      onDeleted?.(product.product_id);
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to delete.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        data-testid="product-form-modal"
        className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border-2 border-primary/10 p-6 sm:p-7 animate-pop-in"
      >
        <button type="button" onClick={onClose} aria-label="Close" data-testid="product-form-close" className="absolute top-4 right-4 h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary grid place-items-center transition">
          <X className="h-5 w-5" />
        </button>

        <h3 className="font-heading font-bold text-xl">
          {isEdit ? `Edit Product #${product?.product_id}` : "Add New Product"}
        </h3>
        <p className="text-xs text-foreground/60">Admin-only · Visible to all visitors instantly.</p>

        <div className="mt-5 space-y-3">
          {form.image && (
            <div className="aspect-square w-32 mx-auto rounded-2xl overflow-hidden bg-brand-lavender border-2 border-primary/10">
              <img src={form.image} alt="Preview" className="h-full w-full object-cover" />
            </div>
          )}

          <Labeled icon={Tag} label="Product Name">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="pf-name" className="ipt" placeholder="e.g. Wooden Building Blocks" />
          </Labeled>

          <Labeled icon={FileText} label="Short Description">
            <textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} rows={2} data-testid="pf-desc" className="ipt resize-none" placeholder="One-line benefit, age, what's special" />
          </Labeled>

          <div className="grid grid-cols-2 gap-3">
            <Labeled icon={DollarSign} label="Price (BDT)">
              <input type="number" min="1" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} data-testid="pf-price" className="ipt" />
            </Labeled>
            <Labeled label="Category">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} data-testid="pf-category" className="ipt">
                {CATEGORY_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </Labeled>
          </div>

          <Labeled label="Badge (displayed on card)">
            <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} data-testid="pf-badge" className="ipt">
              {BADGE_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </Labeled>

          <Labeled icon={ImageIcon} label="Image URL">
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} data-testid="pf-image" className="ipt" placeholder="https://…/your-product.jpg" />
          </Labeled>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} data-testid="pf-featured" className="h-5 w-5 accent-brand-orange" />
            <span className="flex items-center gap-1.5 text-sm font-heading font-bold text-foreground/80">
              <Sparkles className="h-4 w-4 text-brand-orange" />
              Mark as "Best Deal"
            </span>
          </label>
        </div>

        <div className="mt-5 flex gap-2">
          <button type="submit" disabled={submitting} data-testid="pf-submit" className="flex-1 inline-flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft transition disabled:opacity-60">
            {submitting ? "Saving…" : isEdit ? "Save Changes" : "Add Product"}
          </button>
          {isEdit && (
            <button type="button" onClick={handleDelete} disabled={submitting} data-testid="pf-delete" className={`inline-flex items-center justify-center gap-1.5 font-heading font-bold rounded-full px-4 py-3 text-sm transition ${confirmDel ? "bg-red-500 text-white" : "bg-red-50 text-red-500 hover:bg-red-100"}`}>
              <Trash2 className="h-4 w-4" /> {confirmDel ? "Confirm?" : "Delete"}
            </button>
          )}
        </div>
      </form>

      <style>{`
        .ipt {
          width: 100%;
          background: white;
          border: 2px solid rgb(155 135 245 / 0.15);
          border-radius: 1rem;
          padding: 0.75rem 1rem;
          font-size: 0.875rem;
          font-weight: 500;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }
        .ipt:focus { border-color: #9b87f5; box-shadow: 0 0 0 4px rgba(155,135,245,0.15); }
      `}</style>
    </div>
  );
}

function Labeled({ icon: Icon, label, children }) {
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </span>
      {children}
    </label>
  );
}
