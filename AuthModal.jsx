import { useEffect, useState } from "react";
import { X, Mail, Lock, User as UserIcon, Phone } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export default function AuthModal() {
  const { modalOpen, modalMode, closeModal, loginEmail, signupEmail, startGoogleLogin, openLogin, openSignup } = useAuth();
  const [form, setForm] = useState({ email: "", name: "", password: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (modalOpen) {
      setForm({ email: "", name: "", password: "", phone: "" });
      setSubmitting(false);
    }
  }, [modalOpen, modalMode]);

  if (!modalOpen) return null;

  const isSignup = modalMode === "signup";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isSignup) {
        if (!form.name.trim() || form.password.length < 6) {
          toast.error("Name and 6+ char password required.");
          setSubmitting(false);
          return;
        }
        await signupEmail({
          email: form.email.trim(),
          name: form.name.trim(),
          password: form.password,
          phone: form.phone.trim() || undefined,
        });
        toast.success(`Welcome, ${form.name.trim().split(" ")[0]}! 🎉`);
      } else {
        await loginEmail(form.email.trim(), form.password);
        toast.success("Welcome back!");
      }
      closeModal();
    } catch (e) {
      const msg = e?.response?.data?.detail || "Something went wrong. Please try again.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={closeModal}
        data-testid="auth-modal-backdrop"
      />
      <div
        role="dialog"
        aria-modal="true"
        data-testid="auth-modal"
        className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border-2 border-primary/10 p-6 sm:p-8 animate-pop-in"
      >
        <button
          onClick={closeModal}
          data-testid="auth-modal-close"
          aria-label="Close"
          className="absolute top-4 right-4 h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary grid place-items-center transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <h2 className="font-heading font-bold text-2xl">
            {isSignup ? "Create your account" : "Welcome back"}
          </h2>
          <p className="text-sm text-foreground/60 mt-1">
            {isSignup ? "Optional — but makes re-ordering super quick." : "Log in to auto-fill your next order."}
          </p>
        </div>

        {/* Google */}
        <button
          onClick={startGoogleLogin}
          data-testid="auth-google-button"
          className="mt-6 w-full inline-flex items-center justify-center gap-3 rounded-full border-2 border-primary/15 bg-white px-5 py-3 text-sm font-heading font-semibold hover:border-primary/40 hover:bg-primary/5 transition"
        >
          <GoogleIcon /> Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3">
          <span className="flex-1 h-px bg-primary/15" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">or with email</span>
          <span className="flex-1 h-px bg-primary/15" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" data-testid="auth-email-form">
          {isSignup && (
            <FormField icon={UserIcon} placeholder="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} testid="auth-input-name" />
          )}
          <FormField icon={Mail} placeholder="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} testid="auth-input-email" />
          {isSignup && (
            <FormField icon={Phone} placeholder="Phone (optional)" type="tel" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} testid="auth-input-phone" />
          )}
          <FormField icon={Lock} placeholder={isSignup ? "Create a password (6+)" : "Password"} type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} testid="auth-input-password" />
          <button
            type="submit"
            disabled={submitting}
            data-testid="auth-submit"
            className="w-full inline-flex items-center justify-center bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft transition disabled:opacity-60"
          >
            {submitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-foreground/60">
          {isSignup ? (
            <>Already have an account?{" "}
              <button onClick={openLogin} data-testid="auth-switch-login" className="text-brand-purple font-bold hover:underline">Log in</button>
            </>
          ) : (
            <>New to Tahiya KidoMart?{" "}
              <button onClick={openSignup} data-testid="auth-switch-signup" className="text-brand-purple font-bold hover:underline">Create one</button>
            </>
          )}
        </p>
        <p className="mt-3 text-center text-[10px] text-foreground/40 leading-relaxed">
          Signing up is optional — you can still place orders as a guest.
        </p>
      </div>
    </div>
  );
}

function FormField({ icon: Icon, placeholder, type = "text", value, onChange, testid }) {
  return (
    <label className="relative block">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={testid}
        className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-primary/15 bg-white text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.614z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
    </svg>
  );
}
