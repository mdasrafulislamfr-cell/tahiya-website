# Tahiya KidoMart — PRD

## Brand
Tahiya KidoMart — "Learning Through Play". WhatsApp/phone 01743136584, FB https://www.facebook.com/share/18VNGwpcLt/, email tareqsikder7@gmail.com, address Dhonia, Dhaka-1236, Bangladesh. Delivery: ৳70 inside Dhaka, ৳130 outside Dhaka.

## Stack
React 19 + Tailwind + Sonner + lucide + axios — FastAPI + MongoDB (motor) on port 8001 behind `/api`. Hosted on Emergent ingress at https://tahiya-kidomart.preview.emergentagent.com.

## Personas
- **Parent (guest)** — browses, orders COD without sign-up
- **Returning Parent (signed-in)** — Google or email login, autofill checkout
- **Owner / Admin** (`tareqsikder7@gmail.com`) — receives WhatsApp order pings (CallMeBot), moderates reviews

## What's Been Built (so far)
**Frontend**
- Landing page (Hero / Products / About / Why Us / Reviews / Contact / Footer) with sticky floating WA + Messenger buttons
- 7 real products with filter chips (5 categories) + Combo Offer ribbon
- Delivery info strip ৳70/৳130 + per-card delivery breakdown
- Cart drawer with qty controls, localStorage persistence
- 3-step checkout (Cart → Customer Details → Confirmation)
- 64-district dropdown for outside Dhaka
- Cash on Delivery payment card
- Order confirmation with TKM-YYYYMMDD-XXXX ID + printable HTML invoice
- Auth modal (Email+Password + Google sign-in via Emergent OAuth)
- Header user menu (initials + email + Admin badge + Logout)
- Reviews section with auto-published reviews + Write-a-Review form
- Admin two-click delete confirmation on review cards

**Backend (FastAPI + MongoDB)**
- `/api/health` – healthcheck (shows CallMeBot status)
- `/api/auth/signup` `/login` `/me` `/logout` `/google/exchange` – HttpOnly session_token cookie + Bearer fallback
- `/api/reviews` POST (guest OK) / GET (public, phone hidden) / DELETE (admin only)
- `/api/orders` POST (saves to MongoDB, updates `user.last_order_snapshot`, schedules CallMeBot background task)
- `/api/orders/mine` – signed-in customer's orders
- `/api/orders` GET (admin only)
- Admin role auto-assigned when email = `ADMIN_EMAIL` env (`tareqsikder7@gmail.com`)
- CallMeBot helper module (currently disabled — `CALLMEBOT_ENABLED=false` until user provides API key)

## Pending / Next Action Items
- **P0** — User to provide CallMeBot API key (sent "I allow callmebot to send me messages" to +34 621 08 34 84). Once provided, set `CALLMEBOT_APIKEY` + `CALLMEBOT_ENABLED=true` in `/app/backend/.env` and restart backend.
- **P1** — Admin orders panel page (/admin) showing list of orders + reviews + delete actions in one place
- **P2** — Email magic-link signup / password reset
- **P2** — Phone OTP (Twilio) sign-in option
- **P2** — Facebook OAuth (skipped per user choice)

## Test Credentials
See `/app/memory/test_credentials.md`.

## Testing
- iteration_1.json: 100% (static landing only)
- iteration_2.json: backend 24/24, frontend 9/10 (Playwright window.confirm — now replaced with in-app two-click confirm)
