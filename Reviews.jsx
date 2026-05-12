import { useCallback, useEffect, useState } from "react";
import { Star, Quote, MessageSquarePlus, Trash2 } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import ReviewForm from "./ReviewForm";
import { toast } from "sonner";

const SEED_REVIEWS = [
  { review_id: "seed-1", name: "Sumaiya Rahman", initials: "SR", rating: 5, text: "My 4-year-old absolutely adores the Montessori shape sorter! Quality is excellent and delivery was super fast. Will definitely order again.", color: "#9b87f5", _seed: true },
  { review_id: "seed-2", name: "Tanvir Hasan", initials: "TH", rating: 5, text: "Genuine educational toys at honest prices. The wooden train set has lasted months of rough play. Highly recommended for every parent.", color: "#FFB23F", _seed: true },
  { review_id: "seed-3", name: "Nusrat Jahan", initials: "NJ", rating: 5, text: "Tahiya KidoMart's customer support on WhatsApp is so helpful. They suggested age-appropriate STEM blocks for my twins — perfect choice.", color: "#FF99C8", _seed: true },
  { review_id: "seed-4", name: "Rifat Karim", initials: "RK", rating: 5, text: "Beautiful packaging, safe materials, and my kid actually learns while playing. Five stars — couldn't be happier.", color: "#06D6A0", _seed: true },
];

const PALETTE = ["#9b87f5", "#FFB23F", "#FF99C8", "#06D6A0", "#5AB7FF", "#7e69ab"];

export default function Reviews() {
  const { isAdmin, user, isAuthenticated, openSignup } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null); // review_id pending confirm

  const fetchReviews = useCallback(async () => {
    try {
      const { data } = await api.get("/reviews");
      setReviews(data || []);
    } catch (e) {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleDelete = async (review_id) => {
    if (confirmDelete !== review_id) {
      setConfirmDelete(review_id);
      // Auto-cancel confirm after 4s
      setTimeout(() => setConfirmDelete((id) => (id === review_id ? null : id)), 4000);
      return;
    }
    try {
      await api.delete(`/reviews/${review_id}`);
      setReviews((rs) => rs.filter((r) => r.review_id !== review_id));
      toast.success("Review deleted.");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to delete.");
    } finally {
      setConfirmDelete(null);
    }
  };

  const combined = [...reviews, ...SEED_REVIEWS].map((r, idx) => ({
    ...r,
    color: r.color || PALETTE[idx % PALETTE.length],
  }));

  return (
    <section id="reviews" data-testid="reviews-section" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-heading text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
            Parent Reviews
          </p>
          <h2 className="mt-3 font-heading font-bold text-3xl md:text-4xl lg:text-5xl">
            Loved by <span className="text-brand-purple">caring parents</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-foreground/70">
            Real stories from families who trust Tahiya KidoMart.
          </p>
          <button
            onClick={() => setFormOpen(true)}
            data-testid="open-review-form"
            className="mt-6 inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-6 py-3 text-sm shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Write a Review
          </button>
          {!isAuthenticated && (
            <p className="mt-2 text-[11px] text-foreground/50">
              Tip: <button onClick={openSignup} className="text-brand-purple font-bold hover:underline">create an account</button> for faster re-orders.
            </p>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {loading && reviews.length === 0 ? (
            <p className="col-span-full text-center text-foreground/50">Loading reviews…</p>
          ) : (
            combined.map((r, i) => (
              <article
                key={r.review_id || i}
                data-testid={`review-${r.review_id || i}`}
                className="relative bg-white rounded-3xl p-6 shadow-soft border-2 border-primary/5 hover:-translate-y-1 hover:shadow-hover transition-all flex flex-col"
              >
                <Quote className="absolute top-5 right-5 h-7 w-7 text-primary/15" />
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className={`h-4 w-4 ${k < r.rating ? "fill-secondary text-secondary" : "text-foreground/20"}`} />
                  ))}
                </div>
                <p className="text-sm md:text-base text-foreground/80 flex-1 leading-relaxed">"{r.text}"</p>
                <div className="mt-5 flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-full grid place-items-center font-heading font-bold text-white text-base shrink-0"
                    style={{ background: r.color }}
                  >
                    {r.initials || (r.name || "?").split(" ").map((s) => s[0]).slice(0, 2).join("")}
                  </div>
                  <div className="flex-1">
                    <p className="font-heading font-bold text-sm">{r.name}</p>
                    <p className="text-xs text-muted-foreground">Verified Customer</p>
                  </div>
                  {isAdmin && !r._seed && (
                    <button
                      onClick={() => handleDelete(r.review_id)}
                      data-testid={`review-delete-${r.review_id}`}
                      aria-label={confirmDelete === r.review_id ? "Click again to confirm delete" : "Delete review"}
                      title={confirmDelete === r.review_id ? "Click again to confirm" : "Delete"}
                      className={`h-9 px-2.5 rounded-full grid place-items-center transition text-xs font-heading font-bold inline-flex items-center gap-1 ${
                        confirmDelete === r.review_id
                          ? "bg-red-500 text-white shadow-soft"
                          : "bg-red-50 text-red-500 hover:bg-red-100"
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                      {confirmDelete === r.review_id && <span>Confirm?</span>}
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      <ReviewForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmitted={(newReview) => setReviews((rs) => [newReview, ...rs])}
        defaultName={user?.name || ""}
        defaultPhone={user?.phone || ""}
      />
    </section>
  );
}
