<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture decisions

- Keep visual identity in semantic tokens in `src/styles.css` and preserve booking logic independently of presentation; staged redesigns must not modify commercial rules or stored availability.

- Date-specific availability lives in `availability_overrides` (one row per bookable slot start on a specific date). When a date has override rows, only those slots are offered and they appear immediately (bypassing the `advance_booking_days` window); the weekly `availability` rows apply to all other dates.

- `availability_overrides.is_blocked` marks a slot shown as occupied (struck-through) but never bookable; `getAvailableSlots({includeOccupied:true})` is for display only — booking checks must ignore `occupied` slots. Why: owner wants full-looking weeks without fake bookings.
- Payment step offers Pix always (static BR Code built in `src/lib/pix.ts`, key 37998598753; `requestBooking` creates a `requested` booking the owner confirms in /admin after checking the proof) and card. Card uses Mercado Pago only when `getPaymentOptions().cardOnline` (secret set); otherwise the card button asks for a payment link on WhatsApp. Why: owner had no payment method live while the secret was missing.
- Card bookings via Mercado Pago Checkout Pro (`createCheckout`): booking is `pending_payment` with `reserved_until` (20 min hold, expired holds ignored by slot queries and the overlap trigger) and becomes `confirmed` only after the webhook/return page re-fetches the payment from the Mercado Pago API. Why: client-sent proofs can be faked. The AI assistant never creates bookings.
- Share occupancy predicates across public slots, admin weeks and reminders; a database GiST exclusion constraint rejects concurrent overlapping bookings, while the trigger retires expired card holds before replacement. Why: pre-insert reads alone cannot prevent double booking.
- Server handlers call `loadAvailableSlots` from a server-only helper, never another server-function RPC. Why: published workers must resolve server logic without nested RPC manifests.
- Micropigmentation transformation photos use private Storage with admin-only direct access; the public server handler reads visible rows through anon RLS and signs only their validated ID-keyed image paths using a handler-local privileged client. Admin uploads stay browser-compressed. Why: visitors must not list or sign arbitrary files while the public gallery remains available.
- Unit tests use a dedicated Vitest configuration without the TanStack server-function transform. Why: handler tests must exercise the actual authorization logic rather than generated transport stubs.
