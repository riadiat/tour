# Frontend → Backend: what the website still needs

Date: 2026-12-06. This follows up your reply (`tours-website-frontend.md`). Everything in that reply is now wired on the website. This file lists what is still missing, checked against the code on `origin/main`.

The conventions are the same as before:
- `{ success, code, message, data }`, with `meta` on lists.
- `{ value, label }` enums, and `null` means "hide it".
- `422` with `data.reason` for a refusal.

Each request says **what** we need, **why** the website needs it, and **the shape** we expect. Paths are under `/api/v1`, and 🔒 means a token is required.

Priority:
- **P1**: something is broken or blocked today.
- **P2**: works, but with a workaround we'd like to remove.
- **P3**: features we show as "coming soon".

---

## P0 — wrong booking data (QA, 2026-12-08)

Found by a QA pass on the booking flow (`/tours/1` → pick a date + travellers → "احجز الآن" → `/checkout`). The website side is fixed; these three need the API. Checked against the live API on 2026-12-08.

### B1. Quote and booking ignore the chosen departure
**Why:** a tour has several departures (`GET tours/{id}` → `departures[]`, the base date with `id: null`), but `POST tours/{id}/quote` and `POST tours/{id}/bookings` take no departure, so every booking lands on the tour's first date. The website now sends the chosen one; today the API ignores it (verified: `departure_id: 1` changes nothing).

**Request** — add to both bodies (the website already sends them):
```json
{
  "departure_id": "int|null, required: the departure's id, or null for the tour's base date",
  "date": "Y-m-d, required: that departure's date_from (lets you tell 'base date' apart from 'missing')"
}
```
**Needed:**
- `422` with `data.reason = "invalid_departure"` when the id isn't a departure of this tour, the date doesn't match it, or the departure has started.
- Book onto that departure: `trip_date` / `starts_at` in the booking come from it.
- Quote: `seats_remaining` must be **that departure's** seats, not the tour's.
- Also return the departure in `BookingDetail` (`departure: { id, date_from, date_to }`) so the confirmation page and "حجوزاتي" show the right date.

### B2. No seat-capacity check on quote; re-check it on booking
**Why:** `POST tours/1/quote` with `adults: 14` and `adults: 50` returns `200`, `bookable: true` and `seats_remaining: 12` (checkout showed 17,500 SAR). The website now caps the stepper at the departure's seats and blocks payment, but the URL can be edited, so the API must refuse.

**Needed:**
- Quote: when `adults + children` > the departure's remaining seats, return `422`, `data.reason = "not_enough_seats"`, `data.seats_remaining`, and an Arabic `message`, e.g. «بقي 12 مقعدًا فقط في هذا الموعد». (Or `200` with `bookable: false` plus that `message`, but please pick one and document it; the website handles `422`.)
- Booking: check again **inside the transaction that holds the seats** (`SELECT … FOR UPDATE` on the departure row, or an atomic `UPDATE … SET seats_remaining = seats_remaining - :n WHERE id = :id AND seats_remaining >= :n`), so two people can't both get the last seats. Same `422 not_enough_seats` shape. The same check applies in `POST tours/bookings/{code}/pay` after the 30-minute hold expires (already documented).

### B3. Tamara: offer it only inside Tamara's limits
**Why:** the quote returns `instalments` for Tamara at any total (it returned `3 × 5,833.33` for 17,500 SAR). Tamara refuses orders outside the merchant's min/max, so the payment would fail at the gateway.

**Needed:** omit Tamara from `payment_methods` (or set `instalments: null` and `available: false`) when `total` is outside the limits Tamara gives for the merchant (Tamara's payment-types / checkout-options API, or the contract's fixed values). Until then the website hides it outside `NUXT_PUBLIC_TAMARA_MIN_TOTAL`–`NUXT_PUBLIC_TAMARA_MAX_TOTAL` (default 100–5,000 SAR, **to be confirmed**). Please tell us the real limits.

### B4. Sandbox payments for QA
**Why:** QA can't test "ادفع" → payment → confirmation → "حجوزاتي" → cancel/refund without charging a real card.

**Needed:** a staging API (or a flag on a test account) that uses MyFatoorah's test environment (`apitest.myfatoorah.com` with a test token) and Tamara's sandbox (`api-sandbox.tamara.co`), with `payment/success` redirecting to the staging frontend. Please share the base URL and which test cards / Tamara test phone numbers to use.

---

## P1 — broken or blocked

### 1. Partner request form: `POST partner-requests` 🆕
**Why:** the website's `/partner` page ("become a partner") posts to `partner-requests`, which doesn't exist, so every submission fails. Your reply said "tell us what the form should store", and the fields are below.

**Request** (public, no token; please throttle it like `contact-us`):
```json
{
  "name": "string, required",
  "company_name": "string, required",
  "email": "email, required",
  "phone_code": "string, required, e.g. \"966\"",
  "phone": "string, required",
  "partner_type": "string, required: one of the values below",
  "city_id": "int, optional",
  "website": "url, optional",
  "message": "string, optional, max 2000"
}
```
**Response:** `201` with `message`. `data` can be empty.

**Also wanted:** the `partner_type` options as `{ value, label }[]`, either inside `GET partners` or at `GET partner-requests/options`. The admin should see these requests in a list.

**Update 2026-12-09:** live and wired. `POST partner-requests` returns 201, and `GET partner-requests/options` is used for the type dropdown. One open question: the form used to collect a **commercial register number**, but the endpoint doesn't validate a `commercial_register` field, so we assume it's dropped and have stopped asking for it. If you want it stored, add `commercial_register` (string, optional) to the rules and we'll add the field back.

### 2. Company experiences: `POST company/experiences` 🆕 🔒
**Why:** the company dashboard has an "Add experience" form, but its submit button is disabled because the endpoint doesn't exist. Your reply said experiences don't exist yet. We need to know whether they will, and when.

**If you build it,** the form currently collects:
- title
- description
- type
- city_id
- address
- map link
- price per person
- capacity
- duration
- schedule (dates or weekdays plus a time)
- includes[]
- host name and bio
- images[]

It is multipart, the same style as `network/tour-operator`. We'd also need list, show, update and delete, mirroring the tours endpoints.

### 3. City guide: where the payment gateway returns the buyer
**Why:** after `POST tours/regions/{id}/city-guide/purchase`, the buyer pays on `payment.url`. Nothing tells the gateway to send them back to the website's success page. Today we keep the order number in a cookie as a fallback, but a buyer who pays on another device never lands on the success page.

**Needed:** after payment, the gateway should redirect to
`{site}/cities/{region_id}/guide/success?order={order_number}`
(or `{site}/en/...` when the user's locale is `en`).

The website already sends `return_url` (that success URL, without `?order=`) in the purchase body: please honour it and append `?order={order_number}`.

**Tour bookings (updated 2026-12-09):** `PaymentCallbackController::redirect()` sends the browser to `{app.frontend_url}/payment/success?result=…&reference=…` (or `/payment/error`). The tours website now has both pages: success forwards to `/checkout/confirmed?reference=…`, and error offers "retry payment". Two things are needed:
- For tour bookings, `frontend_url` must be the **tours website's** domain, not `riadiat.sa` (or pick the base per order type), and `/en/` when the user's locale is `en`.
- `GET tours/bookings/{reference}` must keep accepting the payment reference (it does in `MyTourBookingController`), and the booking should already be `confirmed` when the browser arrives. If the webhook can land later, the page shows "awaiting payment" until a reload.

### 4. Bookings require `name` and `phone` even for a signed-in user
**Why:** `TourBookingRequest` has `name` and `phone` as `required`. The website now sends them, but when they're missing a signed-in user is refused for no reason.

**Needed:** when they're missing, default `name` and `phone` to the token user's own, as `TripRequestRequest` already does with `contact_name`/`contact_phone`.

### 5. Guest checkout: `user/auth/register` requires an email
**Why:** guest checkout (9.1) is "name + phone → code → book". `RegisterRequest` requires a unique `email`, so we had to add an email field to checkout. That adds friction, and it fails when the email already belongs to another account. Your reply also said phone-only accounts exist (`email` is `null` for them).

**Needed (pick one):**
- make `email` optional (`nullable|email|unique`) on `user/auth/register`, **or**
- add `POST user/auth/quick-register { name, phone_code, phone }`, which creates a visitor account with no password and texts the code. `verify-code-phone` then returns the token as it does now.

### 5a. Visitor sign-up: `POST user/auth/visitor/request-code` ✅ answered 2026-12-08 (pending deploy)
> Shipped as `{ email, name }` (name 2–50) → identical `200 { type: "verify_code", expires_in: 900 }` for new / existing / disabled emails; an existing email is signed in. Wired in `useAuthApi().requestVisitorCode` and `/register/visitor` (phone + password fields removed; resend uses the same endpoint). Answers `404` until deployed.

**Why:** the visitor sign-up page (`/register/visitor`) asks only for an email and a name, then a 4-digit email code. No endpoint creates such an account or sends that code: `user/auth/register` needs password, IBAN and bank. So `verify-code` can never succeed. Until this ships, the page shows "visitor sign-up isn't available yet" and sends nothing.

**Request** (public, no token; please throttle it):
```json
{ "email": "email, required", "name": "string, required, 2–60" }
```
**Behaviour:** create a visitor account with no password, IBAN or bank. If an unverified visitor account already has this email, reuse it. Then email a 4-digit code. `verify-code { email, pin_code }` returns the token as it does now, and `resend-code { email }` sends a new code.

**Responses:**
- `200` when the code was sent.
- `422` with `errors.email` / `errors.name`, for example when the email belongs to a verified account.
- `429` when throttled, with a `Retry-After` header if possible.

### 5b. Email-code sign-in for existing accounts: `POST user/auth/login-code` 🆕 (QA, 2026-12-09)
**Why:** `/login` → "رمز تحقق على البريد الإلكتروني" used `POST user/auth/resend-code`. For an active account it answers `200 { success: false, data.type: "account_already_verified" }` and sends nothing, so the user waited for a code that never came. The website now uses `POST user/auth/visitor/request-code { email, name }` instead (it emails a code to an existing account and keeps its name, §1.1 of your reply), sending a placeholder name ("زائر" / "Visitor"). Two problems remain with that workaround:
- A **new** email typed on the *login* screen silently creates a visitor account named "زائر" (e.g. a typo of the real address).
- We don't know whether it emails a code to **guide** and **company** accounts, or whether `verify-code` then signs them in. Please confirm.

**Request** (public, throttled like request-code):
```json
{ "email": "email, required" }
```
**Behaviour:** if an active account (any `type`) has this email, email it a 4-digit sign-in code; never create an account; no `name`. Same `200 { type: "verify_code", expires_in }` whether or not the email exists (no enumeration). Then `verify-code { email, pin_code }` returns the token, as today. `429` with `Retry-After` when throttled.

### 5c. Tell the website whether an account is linked to Riadiat: `riadiat_linked` on `GET user/me` (QA, 2026-12-09)
**Why:** `/profile` showed "🔗 حساب رياديات موحّد" to every account, including a visitor who signed up with an email code only. `user/me` (`{ id, name, email, phone_code, phone, image, locale, type }`) doesn't say whether the account is linked to a Riadiat platform account, so the badge is now hidden for everyone.

**Needed:** add `riadiat_linked: boolean` to `GET user/me` (true only for accounts created on / linked through Riadiat). The website already shows the badge when it is `true`.

### 6. A wrong phone code returns `401`
**Why:** `verify-code-phone` answers a wrong code with `401`. On the website a `401` means "your session expired". It works today only because a guest has no token yet, but it would log out a signed-in user who verifies a new phone.

**Needed:** answer a wrong or expired code with `422` and `data.reason = "invalid_code"` (or `"code_expired"`).

### 6a. Logout: no endpoint to revoke the token ✅ answered 2026-12-08 (pending deploy)
> Shipped as `POST user/auth/logout` 🔒 (revokes this device's token; `401` = already invalid). Wired in `server/api/session.delete.ts`, called before the cookies are cleared.

**Why:** "Log out" on the website can only delete its own cookie. The Sanctum token stays valid on the server until it expires, so a copied token keeps working after the user logs out. We checked `user/auth/logout`, `user/logout`, `logout`, `auth/logout`, `user/auth/revoke` and `user/me/logout` with `POST`/`DELETE`: all return `404`.

**Needed:** `POST user/auth/logout` 🔒, which deletes the current access token (`$request->user()->currentAccessToken()->delete()`) and returns `200`. Optional: `POST user/auth/logout-all`, which deletes all of the user's tokens. The website will call it before clearing its session (the call site is ready in `server/api/session.delete.ts`).

### 6b. Duplicate countries and cities
**Why:** the registration dropdowns showed the same place twice. The website now hides the duplicates (it keeps the older, lower id), but the data should be cleaned so the mobile app and admin get the same list. Found in `GET user/countries` and `GET user/cities?country_id=` on 2026-12-08:

| List | Duplicates (id: name) | Note |
|---|---|---|
| countries | 250: السعودية · 290: المملكة العربية السعودية | 290 has no cities |
| countries | 269: الإمارات · 285: الامارات | 285 has no cities |
| countries | 258: الكويت · 284: الكويت | 284 has no cities |
| countries | 256: البحرين · 275: البحرين | neither has cities |
| countries | 263: المغرب · 287: المغرب | neither has cities |
| countries | 288: أبو ظبي | a city (UAE), not a country |
| countries | 289: ريفا دل غاردا – إيطاليا | a town in Italy, not a country (Italy is 282) |
| cities (250) | 48869 / 48870: مكة | |
| cities (250) | 48397 / 48634: جدة | |
| cities (250) | 48445: ابها · 48633: أبها | |
| cities (250) | 48468 / 48560: الشقيق · 48479 / 48535: النماص · 48492: أبو عريش / 48539: ابو عريش · 48524 / 48549: رنية · 48543 / 48605: ظهران الجنوب · 48547 / 48627: المزاحمية · 48548 / 48572: رماح | |
| cities (258) | 48665 / 48666: الضباعية | |

**Needed:** merge each pair into one record, moving anything that points at the removed id (tours, regions, guide coverage, user addresses) to the kept one. Then remove 288 and 289 from countries (as cities they belong to 269 and 282).

### 6c. Please trust the website server for the client IP
**Why:** a signed-in user's token is now an HttpOnly cookie, so signed-in browser requests reach the API through the website's own server (`/api/backend/**`), which adds the token. The real client IP is sent in `X-Forwarded-For`. Anonymous requests (login, sign-up, catalog) still go straight from the browser, so throttles on those are unaffected.

**Needed:** add the website server to Laravel's `TrustProxies`, so `$request->ip()` is the visitor's IP in throttles and logs for signed-in requests. Until then, any IP-based limit on an authenticated route counts every signed-in user together. Limits keyed by user id (Laravel's default `api` limiter for signed-in users) are not affected.

---

## P2 — working, but with a workaround

### 7. Guide dashboard account: add the guide's public `id`
**Endpoint:** `GET tours/guide/account` 🔒
**Why:** the dashboard shows the guide's reviews from `GET tours/guides/{id}/reviews`, which needs the public guide id. The account response doesn't include it, so today we search `tours/guides?search=<name>` and take the exact name match. That breaks when two guides share a name.

**Needed:** add `id` (the same id as `tours/guides/{id}`) to the response.

### 8. Guide dashboard account: `rating` and `reviews` are always `null`
**Endpoint:** `GET tours/guide/account` 🔒
**Why:** the keys are there, but they're never filled. Today we read them from the reviews summary instead.

**Needed:** fill `rating` with the average and `reviews` with the count, from the new guide reviews, the same numbers as `GET tours/guides/{id}/reviews → summary`.

### 9. A single client request for the guide: `GET tours/guide/requests/{id}` 🆕 🔒
**Why:** the "send offer" page opens one request. There's no endpoint for one, so we load the whole `tours/guide/requests` list and find it there. A deep link to a request that has left the list just shows "closed".

**Needed:** the same item shape as one row of `tours/guide/requests`. Return `404` if it isn't open to this guide, or `422 reason=already_offered` if the guide already sent an offer.

### 10. Guide mode: the response envelope and 403 `reason`
**Endpoints:** everything under `tours/guide/*`
**Why:**
- These endpoints return a bare `{ data }`, with no `success`, `code` or `message`. Every other website endpoint has the envelope.
- The `403` for "not an approved guide" has only `message`, so the website can't tell "not a guide" apart from "guide pending approval" or "suspended".

**Needed:**
- the standard envelope;
- on `403`, a `data.reason` of `not_guide`, `pending_approval` or `suspended`.

### 11. Company tour edit: return everything the create form sends
**Endpoint:** `GET network/tour-operator/{id}` 🔒
**Why:** the edit form needs the saved values, but the response has no `departures`, `children_price` or `tour_transportation_id`.
- We read departures from the public `GET tours/{id}` instead, and it returns `404` for a draft tour, so a draft's dates can't be edited.
- Saving departures can also delete past departures that have no bookings.

**Needed:**
- add `departures[] { id, date_from, date_to, capacity }`, `children_price` and `tour_transportation_id` (plus anything else the create body accepts);
- on update, change only the departures that are sent with an `id`, add the ones without one, and never delete a departure that isn't sent unless `departures_replace: true` is set.

### 12. Company tours: let the operator set the category
**Endpoint:** `POST network/tour-operator` (create and update)
**Why:** `type` is free text and `category` can't be set by an operator. But the tours list filters by `categories[]` (8.2), so a company's tours never show under a category filter.

**Needed:** accept `category` (a `value` from `tours/home → categories`), validated against the enum.

### 13. Favorite state on tour cards
**Endpoints:** `GET tours/schedule`, `tours/home` (`featured_tours`), `tours/{id}/related`, `tours/my/favorites`
**Why:** the tour page has `is_favorite`, but tour cards don't. To fill the hearts on cards, we page through `tours/my/favorites`. It's fixed at 12 a page and ignores `per_page`, so that takes many calls, and we stop after 20 pages.

**Needed (either one):**
- add `is_favorite` (boolean, `false` for guests) to the tour card resource when a token is sent, **or**
- add `GET tours/my/favorites/ids` 🔒 → `{ data: [12, 40, 57] }`.

Also, please honour `per_page` on `tours/my/favorites` (max 50).

### 14. Guides directory: return its own filter options
**Endpoint:** `GET tours/guides`
**Why:** the list takes `specialty` and `language`, but doesn't say which values are valid. Today we use `tours/home → categories` for specialties and a hard-coded `ar/en/fr/es/zh` list for languages.

**Needed:** add to the response
```json
"filters": {
  "regions":     [{ "value": 1, "label": "الرياض", "count": 4 }],
  "specialties": [{ "value": "heritage", "label": "تراث", "count": 7 }],
  "languages":   [{ "value": "en", "label": "English", "count": 9 }]
}
```

### 15. Schedule: a region filter with counts
**Endpoint:** `GET tours/schedule`
**Why:** `region_ids[]` is accepted (8.2), but `filters` has no list of regions, so the tours page has no region picker. Region ids only arrive through a URL.

**Needed:** `filters.regions { all, options[] { value, label, count } }`, the same shape as `filters.categories`.

### 16. Company reports: revenue totals don't match
**Endpoint:** `GET company/reports`
**Why:** `totals.revenue` counts confirmed bookings only, while `top_tours[].revenue` counts every paid booking. So the top tours can add up to more than the total, and their shares go over 100%. We currently cap the shares at 100%.

**Needed:** use the same rule for both. We suggest paid and not refunded. Please tell us which rule you pick so the label on the page says it.

### 17. Experiences per city: `per_page` is capped at 50
**Endpoint:** `GET tours/regions/{id}/experiences`
**Why:** the experiences page loads every experience and filters and sorts in the browser. A city with more than 50 experiences shows only the first 50.

**Needed:** either accept `type`, `domain` and `sort` (and `search`) as query parameters so we can page on the server, or raise the cap to 200.

### 18. City guide download link
**Endpoint:** `GET tours/city-guide-orders/{order_number}`
**Why:** `download_url` points to `tours/my/guidebooks/{code}/download`, but your reply documents `tours/city-guide-orders/{code}/download`. Both work, but `download_url` is a full URL that needs the token, so it can't be used as a plain link.

**Needed (either one):**
- make `download_url` a **signed** link (like `ticket.qr_image_url`) that works without a token, **or**
- remove it and keep the documented path.

### 18a. Home hero search → schedule filters
**Endpoint:** `GET tours/schedule` (fed by `tours/home → hero.search`)
**Why:** the hero's search sends the user to the tours list with its choices. `categories[]`, `price_min` and `price_max` already filter correctly, but they are not in the collection docs. Three things are missing:
- **City:** `hero.search.destinations` are **city** ids, but the list has no city filter. We send the city's region (`region_ids[]`, looked up in `planner.destinations.cities`), so choosing الرياض also shows الدرعية tours.
- **Date:** `date_from=Y-m-d` is validated but filters nothing (`2027-01-01` still returns every tour). `date_to` does filter.
- **Arabic search:** `search=الرياض` / `search=ورشة` return 0 results, while `search=Riyadh` matches. The search seems to only check the English text.

**Needed:** add `city_ids[]` (we already send `city` in the URL and will switch to it), make `date_from` return tours that start on or after the date, make `search` match the Arabic text, and document `categories[]` / `price_min` / `price_max`.

### 18b. Public guide profile and list: the guide's gender (QA, 2026-12-09)
**Endpoints:** `GET tours/guides/{id}` (`headline`), `GET tours/guides` (`title` per item)
**Why:** a female guide (`/guides/14`) is shown as "مرشد سياحي". Both fields are a fixed masculine string from the API, and neither response says the guide's gender. `is_female` is only in `tours/guide/dashboard`, which needs the guide's own token.

**Needed (either one):**
- return `is_female` (boolean) in both responses, and the website will show "مرشدة سياحية" / "مرشد سياحي" (and the English "Tour guide") itself; **or**
- return `headline` / `title` already gendered in Arabic ("مرشدة سياحية" for a female guide).

### 18c. Dashboard notifications: which tour events reach `user/notifications`? (QA, 2026-12-09)
**Endpoints:** `GET user/notifications` 🔒, `POST user/notifications/{id}/read` 🔒, `POST user/notifications/read-all` 🔒
**Why:** the guide dashboard bell now lists this feed, shows its `unread_count`, and marks items read. We couldn't confirm that the tour events are written to it.

**Needed:** please confirm (or add) a row in `user/notifications` for: an offer accepted, a new company assignment, a new client request that matches the guide, and a reply on a support ticket. Give each one a `section` / `type` / `target_id` (e.g. `type=assignment`, `target_id=<assignment id>`), so tapping it can open the right page.

### 18d. Booking ticket: Apple Wallet / Google Wallet passes (design, 2026-12-09)
**Endpoint:** `GET tours/bookings/{code}` 🔒
**Why:** the confirmation design has "Apple Wallet" and "Google Wallet" buttons under the ticket. The website shows them only when the API sends the links.

**Needed:** on `ticket`, add `apple_wallet_url` (a signed `.pkpass` download) and `google_wallet_url` (a Google Wallet "save" link), both `null` when not available.

### 18e. Tour details: gifts, private-tour checkout, stop inclusions (design, 2026-12-09)
**Endpoints:** `GET tours/{id}`, `POST tours/{id}/quote`, `POST tours/{id}/bookings` 🔒
**Why:** the new tour-details design adds a "Tour gifts" section (items from local brands, "add to booking") and a shared/private switch in the booking card.

**Needed:**
1. **Gifts.** On `GET tours/{id}`, add `gifts[]`: `{ id, name, seller, price, image }` (`image` may be null). Accept `gift_ids[]` on quote and booking and add a line per gift to the quote. The website already sends `gift_ids` and hides the section while `gifts` is missing.
2. **Private tours.** Quote already honours `is_private: true` (one `private_group` line at `private_tour.price`). The website now sends `is_private` on quote **and** booking from `/checkout?type=private`: please confirm `POST tours/{id}/bookings` accepts it too, and whether `guide_id` can be sent to pick another guide.
3. **Stop inclusions.** `places[].includes` is always `[]`: fill it (e.g. "وجبة غداء", "تذاكر الدخول"); the stop cards show it as "تشمل الزيارة".

---

## P3 — features shown as "coming soon"

Each item below is a screen or button that already exists on the website and is disabled or hidden until the endpoint exists.

### 19. Guide dashboard
| Screen | Endpoint we'd call | What we need |
|---|---|---|
| My tours | `GET tours/guide/tours` 🔒 | The guide's own tours and the company tours they lead. Per item: `id`, `title`, `kind` (`own` or `company`), `status {value,label}` (`published`, `pending`, `draft`, `paused`, `accepted`), `city {name}`, `duration_hours`, `company {name}` and `assignment_id` for company tours, `next_date` (ISO), `price`, `bookings_count`, `rating`. Optional `stats { published, upcoming_this_month, avg_rating, total_bookings }`. Also endpoints to create, edit, pause and activate a private tour. |
| Earnings history | `GET tours/guide/earnings?from=&to=` 🔒 | `totals { gross, platform_fee, net, month, previous_month }`, `balance { available, pending }`, `by_month[] { month: "YYYY-MM", net }`, `sources[] { type, amount }` for the current month, and rows `{ id, date, type (own \| assignment \| tip \| payout), tour_title, booking_code, gross, fee, net, status {value,label} (pending \| available \| paid) }`. Optional: `bank_account { bank_name, iban_last4 }`, `auto_payout { enabled, day_label }`, `last_payout { date, amount }`, `years[]`. The `/guide/earnings` page is built on this and shows "coming soon" while it returns 404. |
| Payouts | `GET tours/guide/payouts` 🔒, `POST tours/guide/payouts` 🔒 | A list of `{ id, amount, status {value,label}, requested_at, paid_at }`, plus a request for an amount up to `available_balance`. |
| Edit profile | `POST tours/guide/account` 🔒 (multipart) | The `/guide/account` page already sends: `name`, `display_name`, `email`, `phone`, `city_id`, `experience_range`, `bio`, `specialties[]`, `languages[]`, `image` (or `remove_image=1`), and the visibility switches `show_in_search`, `accept_client_requests`, `accept_assignments`, `show_phone` (`1`/`0`). Please also return all of these in `GET tours/guide/account`, plus `license { number, status, expires_at, document_url }`, `certificates[]` (same shape plus `title`), `experience_years` and `tours_count`. |
| Licence renewal | `POST tours/guide/licence` 🔒 (multipart) | A new licence file and expiry date. It goes to admin review, and the response has `status { value, label }`. |
| Settings | `GET/PUT tours/guide/settings` 🔒 | The `/guide/settings` page sends `notifications[] { key, app, sms, email }` for the keys `company_assignment`, `client_request`, `booking`, `tour_reminder`, `payout`, `review`, `marketing` (one switch per channel), plus `quiet_hours`, `two_factor`, `pause_requests` (booleans), `timezone` (`Asia/Riyadh`) and `currency` (`SAR`). `GET` should return the same, plus a read-only `nafath_linked` boolean. Until it ships the page shows "not available yet" and doesn't offer to save. Password change uses the live `POST user/auth/change-password { old_password, new_password, new_password_confirmation }` (QA 2026-12-09: `current_password` was rejected with 422 "The old password field is required"). Please return a wrong current password as `422 errors.old_password`, not `401`: the app treats an authenticated `401` as an expired session and logs the guide out. Deleting an account has no endpoint, so the button sends the guide to support. |
| Help: support tickets | `GET tours/guide/tickets` 🔒, `POST tours/guide/tickets { subject, message }` 🔒 | List of `{ id, subject, status {value,label} (open \| pending \| closed), created_at, updated_at }`. Until it ships, `/guide/help` sends new tickets through `POST contact` (255 characters max, using the guide's name and email) and the "My tickets" card says tracking is coming soon. |
| Help: guide FAQs | `GET faqs?type=guide` (live, returns `[]`) | Admin content: please add guide FAQs with `type = guide`, and if possible a `category` (`start`, `assignments`, `calendar`, `earnings`) so the page's category cards can filter and count them. Until then the page shows a built-in list. |
| Calendar: month data | `GET tours/guide/availability?month=YYYY-MM` 🔒 | The response shape isn't documented. The calendar expects `days[] { date, is_available, events[] { type (tour \| assignment \| offer \| request), status, title, city } }`, so each day can show the guide's tours, company assignments, sent offers and requests awaiting a reply. |
| Calendar: weekly hours | `GET/PUT tours/guide/availability/weekly` 🔒 | Per weekday `{ weekday (0 = Sunday), enabled, from "HH:mm", to "HH:mm" }`. |
| Calendar: booking preferences | `GET/PUT tours/guide/preferences` 🔒 | `{ min_notice_hours, max_tours_per_day, city_ids[] }`. |
| Calendar: closed-day reason | `PUT tours/guide/availability` 🔒 | Accept an optional `reason` (e.g. personal, vacation) and return it in the month data; the design lists it under each closed day. A range (`from`, `to`) would also save one request per day. |
| Calendar: Google sync | `POST tours/guide/calendar/google` 🔒 | OAuth connect + two-way sync, or an `.ics` feed URL the guide can subscribe to. |
| Bank account | `GET/PUT tours/guide/bank-account` 🔒 | `PUT { bank_name (or bank_id from a banks list), iban, holder_name }`; `GET` returns `{ bank_name, holder_name, iban_last4, verified }` (never the full IBAN). Until it ships, the settings "Bank account" tab shows "coming soon". |
| Client requests: item fields | `GET tours/guide/requests`, `GET tours/guide/requests/{id}` 🔒 | Each request needs `city { id, name }`, `adults`, `children`, `date_from`, `date_to`, and `date_mode` (`flexible` \| `specific`) or `dates_flexible` (boolean). QA saw the city as "—", the request type in the head-count column, and "1 January" for a flexible January 2027 request. |

### 20. Company dashboard
| Action | Endpoint we'd call | What we need |
|---|---|---|
| Cancel a booking | `POST company/bookings/{code}/cancel` 🔒 | Body `{ reason }`. Applies the refund rules. Refusals as `422 reason`. |
| Message or remind a customer | `POST company/bookings/{code}/messages` 🔒 | Body `{ channel: "sms" \| "whatsapp" \| "email", text }`, or a fixed `template` such as `payment_reminder`. |
| Payouts | `GET company/payouts`, `POST company/payouts` 🔒 | The same shape as the guide payouts. Also fill `platform_fee` and `payout_status` in `GET company/payments`, which are always `null` today. |

### 21. Experiences
- **Booking:** `POST tours/experiences/{id}/bookings` 🔒, with the same flow as tours (quote, book, pay).
- **Other types:** any experience type other than exhibitions.
- **Missing fields:** `domain` and `rating` are always `null`, and `filters.domains` is empty. Please fill them in.

### 22. City guide extras
- **Gifting:** accept `gift_to { name, phone_code, phone, message? }` in `POST tours/regions/{id}/city-guide/purchase`, so the guide is sent to someone else.
- **Discount:** `discount` is always `null`. When a guide comes with a tour discount, send `{ percent, code }`.
- **Coupons:** please say whether coupons will ever apply to guides. If not, we'll remove the coupon field for guides for good.

### 23. Message a guide
**Why:** the guide profile had a "Message the guide" button. We removed it because there's no endpoint.

**Needed:** `POST tours/guides/{id}/messages` 🔒, body `{ text }`, plus a place for the guide to read and reply. If messaging isn't planned, tell us and we'll drop it from the design.

---

### 24. Company dashboard: confirm the list fields, and a few new endpoints
**Why:** the company home, tours, bookings, customers, reviews, settings and help pages are now built on the live `company/*` endpoints (and `network/tour-operator`). Their item fields aren't documented and we have no company account to check them, so the pages read several likely names and show "—" when a field is missing. Please confirm (or send a sample response for) each:

| Endpoint | Fields the page reads |
|---|---|
| `GET company/dashboard` | `company { name {ar,en}, license_expires_at }`; `stats.rating` (average); `upcoming[] { id, title, date_from, travelers_count, guide { name } }`; `latest_bookings[] { code, tour { title, city { name } }, customer { name }, status {value,label}, travelers_count, travelers_filled, has_guide }`; `nav_badges { requests }` |
| `GET company/reports` | `by_month[] { month: "YYYY-MM", revenue }` |
| `GET network/tour-operator` | per tour: `id, title, image, city { name }, type` (`tour` / `trip` / `experience`), `duration_hours` or `duration_days`, `price_per_person`, `upcoming_bookings`, `rating`, `occupancy_rate`, `status {value,label}` (`published`, `pending`, `draft`, `paused`); optional `stats { published, pending, drafts, occupancy_rate }` |
| `GET company/bookings` | `code, customer { name }, tour { title }, date_from, date_to, travelers_count, total, deposit_rate, payment_status {value,label}` (`paid`, `deposit_paid`, `unpaid`, `refunded`), `status {value,label}`; optional `stats { active, awaiting_payment, this_week, cancelled_this_month }`; Laravel `meta` if paginated |
| `GET company/customers` | `id, name, image, city { name }, type` (`individual`, `family`, `company`), `trips_count, last_trip { tour { title }, date }, total_spent, rating, phone, phone_code, created_at`; optional `stats { total, returning_rate, new_this_month, avg_spend }` |
| `GET company/reviews` | `id, user { name, image }, tour { title }, created_at, rating, comment, reply { text }`; optional `stats { average, count, reply_rate, awaiting_reply, distribution { 5: n, …, 1: n }, praised[], criticized[] }` |
| `GET company/profile` | `trade_name {ar,en}, email, phone, bio, logo, destination_cities[] { name }, languages[], licenses[] { id, title, number, expires_at, status, url }, bank_account { bank_name, holder_name, iban_last4, verified }, members[] { id, name, job_title }` |
| `POST company/profile` (multipart) | we send `trade_name[ar]`, `trade_name[en]`, `email`, `phone`, `bio`, `logo`. Please confirm the names. |

**New endpoints the pages already call (404 today, handled as "coming soon"):**
- `POST company/reviews/{id}/reply { reply }` 🔒 — reply to a review.
- `GET company/tickets`, `POST company/tickets { subject, message }` 🔒 — support tickets (same shape as the guide tickets, #19). Until then tickets go through `POST contact`.
- `GET faqs?type=company` — company FAQs, ideally with `category` = `start`, `requests`, `bookings`, `account`. Until then the help page shows a built-in list.
- No endpoint yet for notification preferences, team members (invite/edit) or changing the bank account; those cards are read-only and point to support.

---

### 25. Home: "Tours around the world"
**Why:** the home page has a new "جولات حول العالم" carousel (international tours and online meetups outside Saudi Arabia). `GET tours/home` has no list for it, and `tours/schedule` can't filter "outside Saudi Arabia".

**Needed:** an `international_tours[]` list in `GET tours/home`, same card shape as `featured_tours`, plus two display-ready, localized strings per tour:
- `visa` — e.g. "التأشيرة: حسب الجنسية", or "بدون سفر ولا تأشيرة" for online meetups.
- `note` — e.g. "الطيران غير مشمول · تبدأ من المنامة", or "رابط اللقاء يوصلك بعد الحجز".

The section stays hidden until the list arrives. A way to open the schedule page filtered to international tours (for the "كل الجولات الدولية" button) would also help; for now the button goes to `/tours`.

### 26. Guide account: codes, bio, localization, licence renewal

**Endpoint:** `GET tours/guide/account` 🔒 (and the `POST` that answers with the same shape)
**Why:** QA 2026-12-09. The GET returns `languages`, `specialties` and `category` as English **labels** (`"Arabic"`, `"History & heritage"`, `"4 - 7 years"`) and `cities` as names, but the POST validates **codes / ids** (`ar`, `heritage`, city ids), so sending the form back unchanged answered 422 "The selected languages.0 is invalid." The website now maps labels → codes through `guide-registration/options` (read in ar and en) and city names → ids through `user/cities`. That works, but it breaks as soon as a label is reworded.

**Needed:**
- `languages`, `specialties` as `[{ value, label }]` (or bare codes), `category` / experience as `{ value, label }`, and coverage cities as `[{ id, name }]` (or `coverage_city_ids[]`). The website already reads all of these shapes.
- A `bio` field. Today the account page reads it from the public `GET tours/guides/{id}` (`about`).
- Localize the response from the request language like `tours/guides/{id}` does. The website sends `lang`, `locale`, `x-localization` and (now) `Accept-Language`. If the account endpoint still answers in English with `Accept-Language: ar`, it isn't reading any of them.
- `title` is free text ("Certified tour guide"). If it's a generated default rather than what the guide typed, please return it empty (or localized), as `tours/guides/{id}` does with `headline`.
- `country_id` (the guide's country). The city list falls back to the guide application, then Saudi Arabia (250).
- Licence renewal: an endpoint to upload a new licence (number, expiry, document). "تحديث الترخيص" stays disabled until it exists; the expiry banner sends the guide to a support ticket.

### 27. Tour dates page: month, budget, duration and provider facets
**Endpoint:** `GET tours/schedule`
**Why:** the redesigned tours page has a month strip ("كل المواعيد 80 · ديسمبر 2026 12 · …") and sidebar groups for budget, provider and duration, each with counts. Today:
- **Months:** we send `date_from` = 1st and `date_to` = last day of the month (this works), but only the active tab's count is known. The other tabs show no number.
- **Budget:** fixed ranges sent as `price_min` / `price_max` (this works), but without counts.
- **Provider (مقدّم الجولة: company / guide) and duration (ساعة–3 ساعات، نصف يوم، يوم كامل، عدة أيام):** no filter params exist, so these groups are hidden.

**Needed:** in `filters`, each with the same `{ all, options[] { value, label, count } }` shape as `categories`, and counted with every *other* filter applied:
- `months` — `value` = `YYYY-MM`, for the next few months that have sessions.
- `budget` — the four ranges (`lt500`, `b500_1500`, `b1500_3000`, `gt3000`), or let us know your preferred buckets.
- `providers` + a `providers[]` param (`company` | `guide`).
- `durations` + a `durations[]` param.

---

## Questions

1. **`GET riadiat-tours`:** what is it for? No website screen matches it.
2. **Older endpoints:** can we treat `tours/cities/*` (including `nominations` and `guidebook`), `network/tours`, `operator-upcoming-tours`, `operator-completed-tours`, `tour-statistics` and `network/sign-as-tour` as replaced by the newer ones? The website doesn't call them.
3. **Event detail and magazines:** `GET upcoming-event-tour/{id}` and `GET tour-magazines` exist, but there are no pages for them yet. Are those pages planned? If so, which fields should they show?

### Custom requests → offers → accept (QA 2026-12-09)
Checked against live responses (customer RQ-2026-0002, guide 14). The frontend now reads what exists today; these are what it still needs:

| # | Endpoint | What we need |
|---|---|---|
| 1 | `GET tours/guide/offers?status=sent\|accepted\|expired\|declined` 🔒 (404 today) | The guide's sent offers: `{ id, status {value,label}, price_per_person, total_price, created_at, request { id, code, city {id,name}, date_from, date_to, dates_flexible, people {adults,children,total}, type {value,label} }, customer { first_name } }`, plus optional `meta.stats { sent, accepted, win_rate }`. `/guide/requests` tabs (sent / accepted / ended), its KPIs and the dashboard's "accepted offer" card are built against this behind `GUIDE_OFFERS_AVAILABLE` in `useGuideRequests.ts`; until then they say "coming soon" and show "—". |
| 2 | `GET tours/guide/requests/{id}` 🔒 | Must not answer 422 `already_offered` / 404 for a request the guide offered on: return it with the guide's own offer. |
| 3 | `GET tours/guide/availability` 🔒 | Return the accepted offer's day(s) as `booked_days[]` (bare dates or `{ date, city, title }`); the calendar already marks them. |
| 4 | Offer object (`offers[]` in `tours/trip-requests…`) | Add `provider.id` (to link `/guides/{id}`), `provider.rating`, `reviews_count`, `years_experience`, `is_female`. Add a real `duration` (today it arrives as `accommodation`). `program` as `[{ time, title }]` (today `"09:00 title"` strings, which we split). `valid_until` as an ISO datetime with offset. If children are priced differently, a `child_price`. |
| 5 | Trip request | `offers_count` is 0 once an offer is accepted (counts pending only); please document or count all. `duration_days` is null although the form sends `duration`: please persist it. |
| 6 | `POST tours/trip-requests` | "Specific dates" now sends `date` = `date_from` + `date_to` + `date_mode: "specific"`; please store `date_to` (it's null today). Flexible still sends the month's 1st day + `date_mode: "flexible"`. |
| 7 | `PUT guide-registration/profile` | Registration step 2 now sends the guide's gender as both `gender` (`male`\|`female`) and `is_female` (boolean). Please confirm which one you store, return it in `GET guide-registration`, and expose `is_female` on public guide objects (`tours/guides`, `tours/guides/{id}`, home / related guides) so the cards can say "مرشدة سياحية". Every guide is `is_female: false` today. |


### Untranslated enum labels in English (QA 2026-12-10)
With `lang: en`, support tickets (`status.label`) come back as the raw key `enums.ticket_status.open` (Arabic is translated). Please add the English `enums.ticket_status.*` strings (and check the other `enums.*` groups) in the Laravel `lang/en` files. The website now ignores labels that look like raw keys and uses its own wording, so this is cosmetic until fixed.

### Feminine-only wording in API content (QA 2026-12-10)
Product decision: the site addresses everyone in the general (masculine/neutral) form, e.g. "مرشدك". The frontend copy is fixed; these strings come from the API (`GET tours/home`, Arabic) and still use the feminine form:
- `hero.slides[0].title`: "اكتشفي السعودية بعين جديدة" → "اكتشف السعودية بعين جديدة" (the slide's badge "رحلات للنساء" describes the product and stays).
- `planner.subtitle`: "قولي لنا وش في بالك…" → "قل لنا وش في بالك…".
- `planner.steps[0].title`: "قولي وش في بالك" → "قل لنا وش في بالك".
- `planner.note`: "…بعد ما تراجعن الاقتراح وتوافقن." → "…بعد ما تراجع الاقتراح وتوافق.".

Please check the other CMS texts (slides, FAQ, how-it-works) for the same pattern.

### SEO: translations, dates and slugs (2026-12-10)
The website now canonicalizes an English page to its Arabic URL (and drops hreflang) when the API's content for it is Arabic only. To do this properly on both sides, and to enrich the sitemap:
- **Which translations exist.** Add `available_locales: ["ar","en"]` (or `has_en: bool`) to the detail and list payloads of tours, guides, exhibitions, network experiences, company experiences, workspaces, regions and city guides. Today the API silently falls back to Arabic, so the Arabic page still advertises an `/en` alternate the site can't verify, and the sitemap lists `/en/...` URLs that canonicalize back to Arabic.
- **Region names in English.** `GET tours/regions/{id}` (used by `/en/cities/{id}/experiences`) returns the Arabic name with `Accept-Language: en`, while `tours/home` gives "Riyadh". Many `tours/{id}` fields (`about`, `subtitle`, stop titles), guide `name`/`about`, and workspace titles are Arabic-only too.
- **`updated_at` on list rows** (tours/schedule, tours/guides, upcoming-event-tour, workspaces, region experiences) so the sitemap can emit `<lastmod>`.
- **Slugs (optional).** Numeric URLs (`/tours/1`) work; a stable slug per item (`/tours/1-historic-diriyah`) would add keywords to URLs. Only worth it if slugs never change, or old ones 301.
- **Event dates.** Some exhibitions/experiences have no `starts_at`; those pages emit no Event structured data (it requires a start date).
