import { useEffect, useMemo, useState } from "react";
import {
  Minus, Plus, Trash2, ShoppingBag, MessageCircle, X, ArrowLeft,
  User, Phone, MapPin, StickyNote, Banknote, CheckCircle2, FileText, Sparkles, ChevronDown,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatBDT } from "../data/products";
import { BD_DISTRICTS } from "../data/districts";
import { waLink, BRAND } from "../lib/contact";
import { openInvoice } from "../lib/invoice";
import api from "../lib/api";
import { toast } from "sonner";

const DHAKA_DELIVERY = 70;
const OUTSIDE_DELIVERY = 130;

const STORAGE_CUSTOMER = "tkm_customer_v1";
const loadCustomer = () => {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOMER);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return { name: "", phone: "", address: "", district: "", note: "" };
};

export default function CartDrawer() {
  const { items, count, subtotal, isOpen, closeCart, inc, dec, remove, clear } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState("cart"); // cart | details | confirm
  const [area, setArea] = useState("dhaka"); // dhaka | outside
  const [customer, setCustomer] = useState(loadCustomer());
  const [errors, setErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Auto-fill from signed-in user's last order snapshot (one-time when they sign in)
  useEffect(() => {
    const snap = user?.last_order_snapshot;
    if (!snap) return;
    setCustomer((c) => ({
      name: c.name || snap.name || user?.name || "",
      phone: c.phone || snap.phone || user?.phone || "",
      address: c.address || snap.address || "",
      district: c.district || snap.district || "",
      note: c.note || "",
    }));
    // If their last order had a non-Dhaka district, default area to outside
    if (snap.district && snap.district !== "Dhaka" && BD_DISTRICTS.includes(snap.district)) {
      setArea("outside");
    }
  }, [user]);

  const delivery = area === "dhaka" ? DHAKA_DELIVERY : OUTSIDE_DELIVERY;
  const total = subtotal + delivery;
  const areaLabel = area === "dhaka" ? "Inside Dhaka" : `Outside Dhaka${customer.district ? " · " + customer.district : ""}`;

  // Reset to cart step when drawer opens fresh
  useEffect(() => {
    if (isOpen && step === "confirm" && !placedOrder) {
      setStep("cart");
    }
  }, [isOpen, step, placedOrder]);

  const updateField = (key, value) => {
    setCustomer((c) => ({ ...c, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    const effName = (user?.name && user.name.trim()) || customer.name.trim();
    const effPhone = (user?.phone && user.phone.trim()) || customer.phone.trim();
    if (!effName) next.name = "Please enter your name";
    if (!effPhone || effPhone.replace(/\D/g, "").length < 10)
      next.phone = "Enter a valid phone number";
    if (!customer.address.trim() || customer.address.trim().length < 6)
      next.address = "Please share your full delivery address";
    if (area === "outside" && !customer.district)
      next.district = "Please select your district";
    return next;
  };

  const goToDetails = (selectedArea) => {
    if (items.length === 0) return;
    setArea(selectedArea);
    if (selectedArea === "dhaka") {
      setCustomer((c) => ({ ...c, district: "" }));
    }
    setErrors({});
    setStep("details");
  };

  const handlePlaceOrder = async () => {
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please fill the required fields.");
      return;
    }

    try {
      localStorage.setItem(STORAGE_CUSTOMER, JSON.stringify(customer));
    } catch (e) { /* ignore */ }

    setSubmitting(true);
    try {
      const effName = (user?.name && user.name.trim()) || customer.name.trim();
      const effPhone = (user?.phone && user.phone.trim()) || customer.phone.trim();
      const { data } = await api.post("/orders", {
        customer_name: effName,
        customer_phone: effPhone,
        address: customer.address.trim(),
        district: area === "outside" ? customer.district : "Dhaka",
        area,
        note: customer.note.trim() || null,
        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        subtotal,
        delivery,
        total,
        payment_method: "COD",
      });

      const order = {
        orderId: data.order_id,
        placedAt: data.placed_at,
        customer: {
          name: data.customer_name,
          phone: data.customer_phone,
          address: data.address,
          district: data.district,
          note: data.note || "",
        },
        area: data.area,
        areaLabel: data.area === "dhaka" ? "Inside Dhaka" : `Outside Dhaka · ${data.district}`,
        items: data.items,
        subtotal: data.subtotal,
        delivery: data.delivery,
        total: data.total,
        payment: data.payment_method,
      };
      setPlacedOrder(order);
      setStep("confirm");
      clear();
      toast.success("Order placed! We'll call you soon to confirm.");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadInvoice = () => {
    if (placedOrder) openInvoice(placedOrder);
  };

  const handleClose = () => {
    closeCart();
    // After drawer animation, reset state for the next open
    setTimeout(() => {
      if (step === "confirm") {
        setStep("cart");
        setPlacedOrder(null);
      }
    }, 350);
  };

  return (
    <>
      <div
        onClick={handleClose}
        data-testid="cart-backdrop"
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        data-testid="cart-drawer"
        role="dialog"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 z-[61] h-full w-full sm:w-[460px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <DrawerHeader step={step} area={area} delivery={delivery} count={count} onBack={() => setStep("cart")} onClose={handleClose} />

        {step === "cart" && (
          <CartStep
            items={items}
            subtotal={subtotal}
            onInc={inc}
            onDec={dec}
            onRemove={remove}
            onClear={clear}
            onClose={closeCart}
            onCheckout={goToDetails}
          />
        )}

        {step === "details" && (
          <DetailsStep
            area={area}
            setArea={(a) => {
              setArea(a);
              if (a === "dhaka") setCustomer((c) => ({ ...c, district: "" }));
              setErrors((e) => ({ ...e, district: undefined }));
            }}
            subtotal={subtotal}
            delivery={delivery}
            total={total}
            customer={customer}
            errors={errors}
            updateField={updateField}
            onSubmit={handlePlaceOrder}
            submitting={submitting}
            user={user}
          />
        )}

        {step === "confirm" && placedOrder && (
          <ConfirmStep
            order={placedOrder}
            onDownload={handleDownloadInvoice}
            onClose={handleClose}
          />
        )}
      </aside>
    </>
  );
}

function DrawerHeader({ step, area, delivery, count, onBack, onClose }) {
  const titleMap = {
    cart: { title: "Your Cart", sub: `${count} ${count === 1 ? "item" : "items"}` },
    details: { title: "Customer Details", sub: `${area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"} · ৳${delivery} delivery` },
    confirm: { title: "Order Confirmed", sub: "Thank you for shopping with us 💜" },
  };
  const { title, sub } = titleMap[step];
  const showBack = step === "details";
  return (
    <header className="flex items-center justify-between px-5 py-4 border-b-2 border-primary/10">
      <div className="flex items-center gap-2">
        {showBack ? (
          <button
            onClick={onBack}
            data-testid="checkout-back"
            aria-label="Back to cart"
            className="h-10 w-10 rounded-2xl bg-primary/10 hover:bg-primary/20 grid place-items-center text-brand-purple transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <span className={`h-10 w-10 rounded-2xl grid place-items-center ${
            step === "confirm" ? "bg-brand-mint/20 text-emerald-600" : "bg-primary/15 text-brand-purple"
          }`}>
            {step === "confirm" ? <CheckCircle2 className="h-5 w-5" /> : <ShoppingBag className="h-5 w-5" />}
          </span>
        )}
        <div>
          <h3 className="font-heading font-bold text-lg leading-tight">{title}</h3>
          <p className="text-xs text-muted-foreground font-semibold">{sub}</p>
        </div>
      </div>
      <button
        onClick={onClose}
        data-testid="cart-close"
        aria-label="Close cart"
        className="h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20 text-primary grid place-items-center transition"
      >
        <X className="h-5 w-5" />
      </button>
    </header>
  );
}

function CartStep({ items, subtotal, onInc, onDec, onRemove, onClear, onClose, onCheckout }) {
  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12" data-testid="cart-empty">
            <div className="h-20 w-20 rounded-3xl bg-primary/10 grid place-items-center text-brand-purple mb-4">
              <ShoppingBag className="h-9 w-9" />
            </div>
            <p className="font-heading font-bold text-lg">Your cart is empty</p>
            <p className="text-sm text-foreground/60 mt-1">
              Add a few toys and check out in seconds.
            </p>
            <button
              onClick={onClose}
              className="mt-5 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-6 py-3 text-sm shadow-soft transition"
            >
              Browse Toys
            </button>
          </div>
        ) : (
          items.map((i) => (
            <article
              key={i.id}
              data-testid={`cart-item-${i.id}`}
              className="flex gap-3 p-3 rounded-2xl border-2 border-primary/10 bg-white"
            >
              <img src={i.image} alt={i.name} className="h-20 w-20 object-cover rounded-xl bg-brand-lavender shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-sm leading-tight line-clamp-2">{i.name}</p>
                <p className="text-brand-purple font-heading font-bold text-base mt-1">৳ {formatBDT(i.price)}</p>
                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 rounded-full border-2 border-primary/15">
                    <button onClick={() => onDec(i.id)} data-testid={`cart-dec-${i.id}`} aria-label="Decrease" className="h-8 w-8 grid place-items-center text-brand-purple hover:bg-primary/10 rounded-full transition">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-7 text-center font-heading font-bold text-sm" data-testid={`cart-qty-${i.id}`}>{i.qty}</span>
                    <button onClick={() => onInc(i.id)} data-testid={`cart-inc-${i.id}`} aria-label="Increase" className="h-8 w-8 grid place-items-center text-brand-purple hover:bg-primary/10 rounded-full transition">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button onClick={() => onRemove(i.id)} data-testid={`cart-remove-${i.id}`} aria-label="Remove" className="text-foreground/50 hover:text-red-500 transition">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {items.length > 0 && (
        <footer className="border-t-2 border-primary/10 p-5 space-y-3 bg-brand-lavender/40">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground/70 font-semibold">Subtotal</span>
            <span className="font-heading font-bold text-base" data-testid="cart-subtotal">৳ {formatBDT(subtotal)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground">Delivery added at checkout · Payment: Cash on Delivery.</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => onCheckout("dhaka")} data-testid="cart-checkout-dhaka" className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-4 py-3 text-sm shadow-soft transition">
              Checkout · Dhaka
            </button>
            <button onClick={() => onCheckout("outside")} data-testid="cart-checkout-outside" className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-4 py-3 text-sm shadow-soft transition">
              Checkout · Outside
            </button>
          </div>
          <button onClick={onClear} data-testid="cart-clear" className="w-full text-xs font-semibold text-foreground/50 hover:text-red-500 py-1 transition">
            Clear cart
          </button>
        </footer>
      )}
    </>
  );
}

function DetailsStep({ area, setArea, subtotal, delivery, total, customer, errors, updateField, onSubmit, submitting, user }) {
  const hasUserName = !!(user?.name && user.name.trim());
  const hasUserPhone = !!(user?.phone && user.phone.trim());
  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4" data-testid="checkout-form">
        <div className="rounded-2xl bg-primary/5 border-2 border-primary/10 p-3 text-xs text-foreground/70">
          Please share your details. We'll confirm the order on WhatsApp and you'll get an invoice instantly.
        </div>

        {/* Area selector */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery Area</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <AreaPill
              active={area === "dhaka"}
              onClick={() => setArea("dhaka")}
              label="Inside Dhaka"
              sub="৳70"
              testid="area-dhaka"
            />
            <AreaPill
              active={area === "outside"}
              onClick={() => setArea("outside")}
              label="Outside Dhaka"
              sub="৳130"
              testid="area-outside"
            />
          </div>
        </div>

        <Field icon={User} label="Full Name" required error={errors.name} testid="checkout-name" value={customer.name} onChange={(v) => updateField("name", v)} placeholder="e.g. Aisha Rahman" hidden={hasUserName} />
        <Field icon={Phone} label="Phone Number" required error={errors.phone} testid="checkout-phone" value={customer.phone} onChange={(v) => updateField("phone", v)} placeholder="e.g. 017XXXXXXXX" type="tel" inputMode="tel" hidden={hasUserPhone} />

        {(hasUserName || hasUserPhone) && (
          <div data-testid="signed-in-identity" className="rounded-2xl bg-primary/5 border-2 border-primary/15 p-3 flex items-center gap-3">
            <span className="h-9 w-9 rounded-full bg-primary text-white text-xs font-heading font-bold grid place-items-center shrink-0">
              {(user?.name || user?.email || "?").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">Ordering as</p>
              <p className="font-heading font-bold text-sm leading-tight truncate">{user.name}</p>
              {hasUserPhone && <p className="text-xs text-foreground/70 mt-0.5">{user.phone}</p>}
            </div>
          </div>
        )}

        {area === "outside" && (
          <DistrictSelect
            value={customer.district}
            onChange={(v) => updateField("district", v)}
            error={errors.district}
          />
        )}

        <Field icon={MapPin} label="Detailed Address" required error={errors.address} testid="checkout-address" value={customer.address} onChange={(v) => updateField("address", v)} placeholder={area === "outside" ? "House/Road, Area, Thana" : "House/Road, Area, Thana"} textarea />
        <Field icon={StickyNote} label="Note (optional)" testid="checkout-note" value={customer.note} onChange={(v) => updateField("note", v)} placeholder="e.g. Call before delivery, gift wrap, etc." textarea />

        {/* Payment method */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Payment Method</span>
          <div className="mt-1.5 flex items-center gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-3" data-testid="payment-cod">
            <span className="h-10 w-10 rounded-xl bg-emerald-500 text-white grid place-items-center">
              <Banknote className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="font-heading font-bold text-sm text-emerald-700">Cash on Delivery</p>
              <p className="text-[11px] text-emerald-700/70">Pay in cash when your order arrives.</p>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 bg-white rounded-full px-2 py-1 border border-emerald-200">
              Selected
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-brand-lavender/60 border-2 border-primary/10 p-4 text-sm space-y-1.5">
          <Row label="Subtotal" value={`৳ ${formatBDT(subtotal)}`} />
          <Row label={`Delivery (${area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"})`} value={`৳ ${delivery}`} />
          <div className="h-px bg-primary/15 my-2" />
          <Row label="Total (COD)" value={`৳ ${formatBDT(total)}`} bold testid="checkout-total" />
        </div>
      </div>

      <footer className="border-t-2 border-primary/10 p-5 bg-white">
        <button
          onClick={onSubmit}
          disabled={submitting}
          data-testid="checkout-place-order"
          className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-5 py-4 text-base shadow-soft hover:shadow-hover transition disabled:opacity-60"
        >
          <Sparkles className="h-5 w-5" />
          {submitting ? "Placing your order…" : "Place Order · Cash on Delivery"}
        </button>
        <p className="text-[11px] text-muted-foreground mt-2 text-center">
          Your order goes straight to Tahiya KidoMart. You'll get an invoice instantly.
        </p>
      </footer>
    </>
  );
}

function ConfirmStep({ order, onDownload, onClose }) {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-6" data-testid="order-confirmation">
      <div className="text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 grid place-items-center mb-4 animate-pop-in">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h3 className="font-heading font-bold text-2xl">Order Placed!</h3>
        <p className="text-sm text-foreground/70 mt-1">
          Thanks <span className="font-bold text-brand-purple">{order.customer.name.split(" ")[0]}</span>! Your order is with <span className="font-bold text-brand-purple">Tahiya KidoMart</span> — they'll call you shortly to confirm.
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-orange bg-secondary/15 rounded-full px-3 py-1">
          Order ID: <span data-testid="order-id" className="text-foreground">{order.orderId}</span>
        </p>
      </div>

      <div className="mt-6 rounded-2xl border-2 border-primary/10 bg-brand-lavender/30 p-4 space-y-3">
        <SummaryRow label="Customer" value={order.customer.name} />
        <SummaryRow label="Phone" value={order.customer.phone} />
        <SummaryRow label="Address" value={`${order.customer.address}${order.area === "outside" ? `, ${order.customer.district}` : ""}`} multiline />
        {order.customer.note && <SummaryRow label="Note" value={order.customer.note} multiline />}
        <SummaryRow label="Payment" value="Cash on Delivery" />
        <div className="h-px bg-primary/15" />
        {order.items.map((i) => (
          <div key={i.id} className="flex justify-between text-sm">
            <span className="text-foreground/80">{i.name} × {i.qty}</span>
            <span className="font-bold">৳ {formatBDT(i.qty * i.price)}</span>
          </div>
        ))}
        <div className="h-px bg-primary/15" />
        <Row label="Subtotal" value={`৳ ${formatBDT(order.subtotal)}`} />
        <Row label={`Delivery (${order.areaLabel})`} value={`৳ ${formatBDT(order.delivery)}`} />
        <Row label="Total (COD)" value={`৳ ${formatBDT(order.total)}`} bold />
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          onClick={onDownload}
          data-testid="order-download-invoice"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft transition"
        >
          <FileText className="h-4 w-4" /> Download Invoice
        </button>
        <a
          href={waLink(`Hi! My order ${order.orderId} for ৳${formatBDT(order.total)} (COD). Any update?`)}
          target="_blank"
          rel="noreferrer"
          data-testid="order-whatsapp-followup"
          className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-heading font-semibold rounded-full px-5 py-3 text-sm shadow-soft transition"
        >
          <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
        </a>
      </div>

      <button
        onClick={onClose}
        data-testid="order-continue-shopping"
        className="mt-4 w-full text-sm font-heading font-bold text-brand-purple hover:underline"
      >
        Continue Shopping
      </button>

      <p className="text-[11px] text-muted-foreground mt-4 text-center">
        Need help? WhatsApp {BRAND.phone} · {BRAND.email}
      </p>
    </div>
  );
}

function AreaPill({ active, onClick, label, sub, testid }) {
  return (
    <button
      onClick={onClick}
      data-testid={testid}
      className={`rounded-2xl border-2 px-3 py-3 text-left transition ${
        active
          ? "border-primary bg-primary/10 text-brand-purple shadow-soft"
          : "border-primary/15 bg-white text-foreground/70 hover:border-primary/40"
      }`}
    >
      <p className="font-heading font-bold text-sm leading-tight">{label}</p>
      <p className="text-xs mt-0.5 font-semibold opacity-80">{sub} delivery</p>
    </button>
  );
}

function DistrictSelect({ value, onChange, error }) {
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <MapPin className="h-3.5 w-3.5" />
        District
        <span className="text-brand-orange">*</span>
      </span>
      <div className={`mt-1.5 relative rounded-2xl border-2 bg-white ${error ? "border-red-400" : "border-primary/15 focus-within:border-primary"}`}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          data-testid="checkout-district"
          className="appearance-none w-full bg-transparent px-4 py-3 pr-10 text-sm focus:outline-none font-semibold"
        >
          <option value="" disabled>Select your district</option>
          {BD_DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/50 pointer-events-none" />
      </div>
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}
    </label>
  );
}

function Field({ icon: Icon, label, required, error, testid, value, onChange, placeholder, type = "text", textarea = false, inputMode, hidden = false }) {
  if (hidden) return null;
  const base = "w-full rounded-2xl border-2 bg-white px-4 py-3 text-sm focus:ring-4 outline-none transition";
  const ok = "border-primary/15 focus:border-primary focus:ring-primary/15";
  const bad = "border-red-400 focus:border-red-500 focus:ring-red-200";
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
        {required && <span className="text-brand-orange">*</span>}
      </span>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} data-testid={testid} className={`${base} ${error ? bad : ok} resize-none mt-1.5`} />
      ) : (
        <input type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} data-testid={testid} className={`${base} ${error ? bad : ok} mt-1.5`} />
      )}
      {error && <p className="mt-1 text-xs text-red-500 font-semibold">{error}</p>}
    </label>
  );
}

function Row({ label, value, bold, testid }) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? "font-heading font-bold text-base" : "text-foreground/70 font-semibold"}>{label}</span>
      <span data-testid={testid} className={bold ? "font-heading font-bold text-lg text-brand-purple" : "font-heading font-bold"}>{value}</span>
    </div>
  );
}

function SummaryRow({ label, value, multiline }) {
  return (
    <div className={multiline ? "" : "flex items-center justify-between"}>
      <span className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">{label}</span>
      <span className={`${multiline ? "block mt-0.5" : ""} font-heading font-bold text-sm break-words`}>{value}</span>
    </div>
  );
}

/* ---------- (legacy direct-WhatsApp helper removed — backend handles owner ping) ---------- */
