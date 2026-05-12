import { useState } from "react";
import { Star, X, MessageSquareQuote } from "lucide-react";
import api from "../lib/api";
import { toast } from "sonner";

export default function ReviewForm({ open, onClose, onSubmitted, defaultName = "", defaultPhone = "" }) {
  const [form, setForm] = useState({
    name: defaultName,
    phone: defaultPhone,
    rating: 5,
    text: "",
  });
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Please enter your name.");
    if (form.phone.replace(/\D/g, "").length < 10) return toast.error("Please enter a valid phone.");
    if (form.text.trim().length < 4) return toast.error("Please write a few words about your experience.");

    setSubmitting(true);
    try {
      const { data } = await api.post("/reviews", form);
      toast.success("Thanks for your review! 💜");
      onSubmitted?.(data);
      onClose?.();
      setForm({ name: defaultName, phone: defaultPhone, rating: 5, text: "" });
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not submit review. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        data-testid="review-form"
        className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border-2 border-primary/10 p-6 sm:p-7 animate-pop-in"
      >
        <button type="button" onClick={onClose} aria-label="Close" data-testid="review-form-close" className="absolute top-4 right-4 h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary grid place-items-center transition">
          <X className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <span className="h-12 w-12 rounded-2xl bg-secondary/20 grid place-items-center text-brand-orange">
            <MessageSquareQuote className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-heading font-bold text-xl">Write a Review</h3>
            <p className="text-xs text-foreground/60">Help other parents discover our toys.</p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            data-testid="review-input-name"
            className="w-full px-4 py-3 rounded-2xl border-2 border-primary/15 bg-white text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone (not shown publicly)"
            type="tel"
            data-testid="review-input-phone"
            className="w-full px-4 py-3 rounded-2xl border-2 border-primary/15 bg-white text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition"
          />

          {/* Rating */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Rating</p>
            <div className="flex items-center gap-1" data-testid="review-rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm({ ...form, rating: n })}
                  data-testid={`review-rating-${n}`}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  className="p-1 transition hover:scale-110"
                >
                  <Star className={`h-7 w-7 ${n <= form.rating ? "fill-secondary text-secondary" : "text-foreground/25"}`} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            placeholder="Share your experience…"
            rows={4}
            data-testid="review-input-text"
            className="w-full px-4 py-3 rounded-2xl border-2 border-primary/15 bg-white text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-testid="review-submit"
          className="mt-5 w-full inline-flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft transition disabled:opacity-60"
        >
          {submitting ? "Posting…" : "Post Review"}
        </button>
      </form>
    </div>
  );
}
