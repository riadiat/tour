# Backend reply to `BACKEND_MISSING_ENDPOINTS.md`

Date: 2026-12-06. This file follows your numbering. For each item it gives the final path, and whether the endpoint is **new**, **already existed**, or is **not available yet**. Every request is in both Postman collections:

- `Riadiat_Tours.postman_collection.json`: new folders «صفحة المدينة (بالمنطقة)», «المرشدون», «لوحة المرشد (الموقع)», «لوحة الشركة السياحية» and «حسابي — إضافات الموقع».
- `Riadiat_API_organized.postman_collection.json`: the same folders, under «11 · Tours».

The conventions are yours: `{ success, code, message, data }`, a `meta` object on lists, `{ value, label }` enums, full image URLs, and `null` meaning "hide it". Existing responses have only gained keys. Nothing was renamed or removed.

Errors:
- `422` with `errors` is a validation error.
- `422`/`403` with `data.reason` is a refusal. Branch on `reason`, show `message`.
- `404` also covers "not yours": someone else's booking, order or request answers 404, not 403.

---

## 1. City page — by region id ✅ new

| Your request | Final |
|---|---|
| 1.1 details | `GET tours/regions/{id}` |
| 1.2 map | `GET tours/regions/{id}/map` |
| 1.3 guides | `GET tours/regions/{id}/guides?per_page=6`, plus `meta` |
| 1.4 product | `GET tours/regions/{id}/city-guide` |
| 1.4 purchase | `POST tours/regions/{id}/city-guide/purchase` 🔒, body `{ payment_method }` (`apple_pay`, `mada`, `card` or `tamara`) |
| 1.4 success page | `GET tours/city-guide-orders/{order_number}` 🔒 |
| 1.4 download | `GET tours/city-guide-orders/{order_number}/download` 🔒, a PDF Blob, 5 downloads max (then `422 reason=download_limit`) |
| 1.5 experiences | `GET tours/regions/{id}/experiences` |

Where the content comes from:
- A region gathers its cities. The text, images and paid guide come from the region's first visible **city page** (admin: الجولات السياحية ← صفحات المدن).
- If a region has no city page yet, `name`/`region_label` still come back, but `hero.tagline`, `chips`, `about` and `guide_product` are empty or `null`.

Shape notes:
- **1.1:** `facts[]` holds only the facts the admin filled in.
- **1.4 product:** `contents[]` is one line per item, written in the admin as "title | description". `pages`, `rating` and `discount` are `null` for now.
- **1.4 purchase:**
  - The coupon is not supported on guides.
  - The response is `{ data: order, payment: { url, checkout } }`. Open `payment.url`.
  - After the gateway returns, poll the success page until `status.value` is `paid`.
- **1.4 success page:** `download_url` stays `null` until the payment is confirmed.
- **1.5 experiences:** these are the city's **exhibitions** only (`type.value = "exhibition"`).
  - `domain` and `rating` are `null`, and `filters.domains` is empty.
  - No other experience type exists yet, and experiences **cannot be booked** yet.

## 2. Guides ✅ new

| Your request | Final |
|---|---|
| 2.1 list | `GET tours/guides?region_id=&specialty=&language=&search=&page=&per_page=` |
| 2.2 profile | `GET tours/guides/{id}` (404 if unknown or not approved) |
| 2.3 reviews | `GET tours/guides/{id}/reviews`, plus `meta` and `summary { average, count }` |
| new | `POST tours/guides/{id}/reviews` 🔒, body `{ rating (1-5), comment? }` |
| 2.4 book this guide | **no separate endpoint**: see below |

- `specialty` takes the values of `tours/home → categories`. `language` is `ar`, `en`, `fr`, `es` or `zh`.
- **Guide ratings are now the guide's own**, from the new guide reviews.
  - Only a traveller whose paid trip with that guide has already taken place can review them; anyone else gets `403 reason=not_guided`.
  - Sending a review again updates it.
- `license` is `null` unless the licence is still valid.
- **2.4 — booking a guide is a private tour.**
  - `booking.options[]` lists the guide's tours that can be booked privately: `{ id (tour id), label, price (whole group), currency, max_people }`.
  - Book with the **existing** `POST tours/{option.id}/bookings` and send `is_private: true`, `trip_date`, `guide_id`.
  - It is a direct booking with payment, not a quote. The guide's availability is checked at booking (`422 reason=guide_unavailable`).
  - `booking` is `null` when the guide has no private tour.

## 3. Customer account

| # | Status | Path |
|---|---|---|
| 3.1 | ✅ new | `GET user/me` 🔒 and `PUT user/me` 🔒 (send **POST** multipart when there is an `image`) |
| 3.2 | ✅ existed, plus your shape | list: `GET tours/my/favorites`; add: `POST tours/my/favorites { type, id }`; remove: `DELETE tours/my/favorites/{type}/{id}` |
| 3.3 | ✅ existed, plus your names | `GET/PUT tours/my/notification-settings` (same as `tours/my/notifications`) |
| 3.4 | ✅ existed, extended | `GET tours/my/payments`; invoice: `GET tours/my/payments/{booking_code}/invoice` (PDF Blob) |
| 3.5 | ✅ existed | `GET tours/my/trip-requests`, plus `stats.open_trip_requests` in the dashboard |

- **3.1:**
  - `GET` returns `{ id, name, email, phone_code, phone, image, locale, type }`.
  - `email` is `null` for phone-only accounts.
  - `locale` is `ar` or `en`.
- **3.2:**
  - Only `type: "tour"` is supported. `experience` and `region` get `422` (POST) or `404` (DELETE).
  - The list returns tour cards (the same shape as the schedule), not `{ type, item }`.
  - The dashboard now has `stats.favorites_count`, and also `favorites { count, items }`.
- **3.3:**
  - `PUT` accepts your `{ settings: [{ key, enabled }] }`.
  - The `booking_payment` row is `locked`, and changes to it are ignored. Unknown keys are ignored too.
  - Each row has `title`, which is the same as `label`.
- **3.4:**
  - Each row gained `id`, `booking_code`, `tour_title`, `status { value, label }`, `refund_amount` and `invoice_url`.
  - The list holds bookings only. Guidebook purchases are listed at `GET tours/my/guidebooks`.

## 4. Custom trip request ✅ existed, now accepts your form

| Your request | Final |
|---|---|
| 4.1 options | `GET tours/trip-requests/options`, the same payload as `GET tours/planner` (destinations, durations, budgets, interests, `custom_request { types, services, contact_methods }`) |
| 4.2 submit | `POST tours/trip-requests` 🔒 |
| 4.3 request + offers | `GET tours/trip-requests/{code}` 🔒 |
| 4.4 accept offer | `POST tours/trip-requests/{code}/offers/{offer}/accept` 🔒 |

- **4.2 accepts your field names.** They map onto ours like this:

  | Yours | Ours |
  |---|---|
  | `destination_id` | `city_id` |
  | `date` | `date_from` |
  | `date_mode: "flexible"` | `dates_flexible: true` |
  | `budget_from`, `budget_to` | `budget_min`, `budget_max` |
  | `name` | `contact_name` |
  | `phone_code` + `phone` | `contact_phone` |
  | `contact_channels[0]` | `contact_method`: `whatsapp`, `call` or `platform` |

- `type` is required and takes one of `individual`, `group`, `company` or `exhibition`. `adults` is required.
- The response gained `id`, `reference` (= `code`) and `offers_deadline`.
- **Auth:** you must be logged in. A guest signs up and verifies the phone first, as in 9.1.
- **4.4 does not take payment.** It accepts the offer and declines the others, and the team arranges the deposit with the customer. The response is the updated request, not a booking.

## 5. Planner ✅ existed, now accepts POST

- **5.1:** `GET tours/planner/options`, the same as `GET tours/planner`.
- **5.2:** `POST tours/planner/suggestions` accepts `{ prompt, destination_id, duration, budget_min, budget_max, interests[] }`. The `GET` with query parameters still works.
  - `duration` is a `value` from the options' `durations`.
  - Each item gained `type: "tour"`, `tags[]`, `provider` and `currency`, and already had `match` and `reasons[]`.
  - Only tours are suggested, not experiences.
  - The ranking is computed from filters and keywords. It does not use AI.

## 6. Guide dashboard 🔒 (approved guide; anyone else gets 403)

The website uses the same endpoints as the mobile app's guide mode, mounted under `tours/guide`:

| Screen | Path |
|---|---|
| 6.1 dashboard | `GET tours/guide/dashboard` |
| 6.2 assignments | `GET tours/guide/assignments`, `POST tours/guide/assignments/{id}/accept`, `POST tours/guide/assignments/{id}/decline` |
| client requests | `GET tours/guide/requests`, `GET tours/guide/requests/{id}/offer-terms`, `POST tours/guide/requests/{id}/offers` |
| calendar | `GET tours/guide/availability?month=YYYY-MM`, `PUT tours/guide/availability { date, is_available }` |
| availability toggle | `POST tours/guide/status { is_available }` |
| profile and licence | `GET tours/guide/account` (view only) |
| reviews | the public `GET tours/guides/{id}/reviews` |

- **6.1 shape:** `{ name, is_female, is_available, next_tour { id, title, start, end, meeting_point, travelers, is_live }, month_earnings, client_requests, new_assignments, week[] { tour_id, title, subtitle, date } }`. It is not the `user / stats / upcoming / nav_badges` shape you proposed:
  - `month_earnings` is gross, before the platform's share.
  - `new_assignments` and `client_requests` are the badge counts.
- **Assignments:** the admin creates them from «مهام المرشدين». There is no company-side screen for creating them yet. `decline` takes no reason.
- **Sending an offer:** `{ price_per_person, duration?, stops[] { time, title }, template_id? }`.
- **Not available yet:** "my tours" (use the public profile), earnings history and payouts, licence renewal and settings.

### 6.4 Suggest a landmark or figure ✅ new
`POST tours/suggestions/highlights` 🔒, multipart: `{ region_id, city_id?, kind (landmark|figure), title, description, image? }`.
- The admin reviews it in «ترشيحات الشخصيات».
- Approving it creates a hidden landmark or figure, with the photo already in its media.

## 7. Tourism company dashboard 🔒 ✅ new, at `/api/v1/company/*` (approved company; anyone else gets 403)

| Screen | Path |
|---|---|
| Dashboard | `GET company/dashboard` |
| Requests | `GET company/requests`, `GET company/requests/{id}` |
| Send an offer | `POST company/requests/{id}/offers { price, summary?, includes[]?, program[]?, expires_at? }` |
| Bookings | `GET company/bookings?tour_id=&status=&date_from=&date_to=`, `GET company/bookings/{code}` |
| Travelers | `GET company/bookings/{code}/travelers` |
| Customers | `GET company/customers` |
| Reports | `GET company/reports?from=&to=` |
| Reviews | `GET company/reviews` |
| Payments | `GET company/payments` |
| Settings | `GET company/profile`, `POST company/profile` (multipart, `logo`) |
| **Tours** | the existing `network/tour-operator` (list, create, update, delete) |

- **Tours:** the 500 errors came from a missing `tours.user_id` column, which is now added. A company's tours are the ones it created through these endpoints.
- **Requests:** these are the open ones in the company's destination cities, plus those with no city. A request disappears from the list once the company has sent an offer.
- **Reports:** grouped by the date the booking was **made**, defaulting to the last 6 months. The response has `totals`, `by_month[]` and `top_tours[]`.
- **Payments:** `platform_fee` and `payout_status` are `null`, because payouts are not recorded yet.
- **Settings:** licence numbers can't be changed here. The admin manages them.
- **Not available yet:** `POST company/experiences` (experiences don't exist yet). The lookup `GET network/tour-transportaion` does belong to the create-tour form.

## 8. Changes to existing endpoints

| # | Status |
|---|---|
| 8.1 more dates | ✅ already in `GET tours/{id}` as `departures[] { id, date_from, date_to, capacity, seats_remaining }` (`id = null` is the tour's own date). Send `departure_id` (not `date_id`) to `quote` and `bookings`. |
| 8.1 logistics | ✅ `before_booking { accommodation[], transport[], meals[] }` |
| 8.1 FAQ | ✅ `faqs[] { question, answer }` |
| 8.1 guide card | ✅ `presenters.items[]` now has `license_number`, `languages`, and the guide's own `rating` and `reviews_count` |
| 8.1 places | ✅ `places[]` has `day_label`, `duration`, `area` and `includes[]` |
| 8.2 schedule | ✅ new filters: `categories[]`, `region_ids[]`, `date_from`, `date_to`, `price_min`, `price_max`. New `filters.categories { all, options[] {value,label,count} }`. The price is the adult price, and a date matches the tour's own date or any extra departure. |
| 8.3 upcoming events | ✅ `meta` added (`per_page`). Each item gained `image`, `starts_at` and `city { id, name }`. `type` is a plain string. An unknown id now returns **404**. The admin sets the date, city and image on the event form. |
| 8.4 magazines | ✅ an unknown id now returns **404** |
| 8.5 operator | ✅ fixed by adding `tours.user_id` |
| 8.6 QR image | ✅ `ticket.qr_image_url` is a signed link, valid for one day, to an SVG. It works in `<img src>` without a token. |
| 8.7 login user | ✅ the login and verify responses now include `phone_code` and `type` (`visitor`, `guide` or `company`). `phone` was already there. |
| 8.8 content | Not a code change: the admin has to fill in regions, city pages, footer settings and home content. `tours/highlights` returns 422 for a region id that doesn't exist yet. |

## 9. Calls to confirm

| Call | Answer |
|---|---|
| `POST user/auth/register` | ✅ exists. It requires `name`, `email`, `phone_code`, `phone`, `password` + `password_confirmation`, `user_type` and `user_subscription_id`. It sends codes to both the email and the phone. |
| `POST user/auth/verify-code-phone` | ✅ **changed**. Body: `{ phone, pin_code_phone }` (4 digits; the field is `pin_code_phone`, not `pin_code`), plus `fcm_token?`. It now returns the full login payload **with `token`**; before, it returned `data: []`. |
| `POST user/auth/resend-code` | `{ email }`. For the phone use `POST user/auth/resend-code-phone { phone }`. |
| `GET user/countries`, `GET user/cities?country_id=` | ✅ exist |
| `POST /api/v1/newsletter` | ✅ exists (it is mounted under `/v1` too) |
| `POST contact` | it is **`POST contact-us`** |
| `POST partner-requests` | ❌ not found. Partners are read with `GET partners`. Tell us what the form should store. |
| `GET privacy`, `GET terms` | ✅ exist |
| `GET user/statistics-network` | ✅ exists |

### 9.1 Guest checkout ✅
Yes: `user/auth/register`, then `user/auth/verify-code-phone`, now returns a token. Use it right away for `POST tours/{id}/bookings`.
