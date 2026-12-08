# تعديلات الـ API — دورة الاستشارات + ملاحظات QA لموقع الجولات

> **لمطوّر الواجهة.** تاريخ التغيير: 2026-12-07. الإشعارات في ملف منفصل: `docs/FRONT_CONSULTATION_NOTIFICATIONS.md`.
> كل المسارات تحت `/api/v1`. 🔒 = تحتاج `Authorization: Bearer`.

# الجزء الأول — دورة حجز الاستشارة كاملة

## لماذا

شراء الاستشارة عبر `POST /pay` كان يفشل عند تأكيد الدفع: لا يتأكد الموعد ولا يُضاف نصيب المستشار لمحفظته ولا يصل أي إشعار، للعميل أو للمستشار. وكان الحجز من `{consultation}/book` يحجز الموعد للأبد حتى لو لم يُدفع. الآن الدورة:

```
العميل: مواعيد متاحة → حجز مؤقت (15 دقيقة) → دفع → ✅ مؤكَّد (إشعار للطرفين + محفظة المستشار)
المستشار: يرى الحجز → يرسل رابط الجلسة (إشعار للعميل) → تذكير للطرفين قبل ساعة → ينهي الجلسة (إشعار للعميل)
```

## 1. المواعيد المتاحة — `GET consulting/{consultation}/slots` 🔒

بدون تغيير في الشكل. الفرق: `is_booked` صار يعتبر فقط الحجوزات المدفوعة والحجوزات المؤقتة السارية؛ الحجز المؤقت المنتهي أو الملغى يعيد الموعد متاحًا.

## 2. الحجز المؤقت — `POST consulting/{consultation}/book` 🔒

Body كما هو: `timetable_id`, `slot_id`, `booking_date` (`Y-m-d`), `booking_time` (`H:i`).

```json
{ "success": true, "code": 200, "message": "تم حجز الموعد مؤقتًا، أكمل الدفع خلال 15 دقيقة",
  "booking_id": 418, "consultant_id": 12, "date": "2026-12-20", "from": "10:00", "to": "10:30",
  "booking_status": "pending", "requires_payment": true, "amount": 200, "expires_at": "2026-12-07T21:15:00+03:00" }
```
المفاتيح الجديدة (إضافة فقط، على مستوى الجذر مثل القديمة): `booking_status`, `requires_payment`, `amount`, `expires_at`.

| الحالة | متى | `data.reason` |
|---|---|---|
| 200 | تم الحجز المؤقت — أو **تأكد مباشرة** إن كانت الاستشارة مجانية (`requires_payment: false`, `booking_status: confirmed`) | — |
| 404 | الاستشارة غير موجودة | — |
| 409 | الموعد محجوز | `slot_taken` |
| 422 | الموعد لا يخص مستشار الاستشارة | `slot_not_offered` |
| 422 | تحاول حجز استشارتك أنت | `own_consultation` |
| 422 | الاستشارة موقوفة أو غير معتمدة | `consultation_unavailable` |

⚠️ **تغيّر سلوك:** لم يعد الحجز يرسل إشعارًا قبل الدفع.

## 3. الدفع — `POST pay` 🔒

أضف **`consultation_booking_id`** (الـ `booking_id` من الخطوة 2) بجانب `consultation_id`:

```json
{ "consultation_id": 57, "consultation_booking_id": 418, "gateway": "myfatoorah" }
```

| الحالة | متى | `data.reason` |
|---|---|---|
| 200 | `{ payment_url }` كما كان | — |
| 404 | الحجز ليس لك أو لا يخص هذه الاستشارة | `not_found` |
| 422 | انتهت مهلة الحجز المؤقت أو أُلغي — اطلب من المستخدم اختيار الموعد من جديد | `hold_expired` |
| 422 | الحجز مدفوع بالفعل | `already_paid` |

- بدء الدفع يجدّد مهلة الحجز 15 دقيقة.
- لو وصل الدفع متأخرًا والموعد ما زال شاغرًا → يتأكد عادي. لو أخذه غيره → الحجز `expired` ويصل العميل إشعار `refund_pending`، والإدارة تعيد المبلغ.
- بدون `consultation_booking_id` (الكود القديم): الدفع يتأكد ويصل المستشار إشعار، لكن **بدون موعد** (يتفق المستشار مع العميل). أرسل الحقل دائمًا.

## 4. حجوزاتي (العميل) 🆕 🔒

| Method | Path | الوصف |
|---|---|---|
| GET | `consulting/user/consultation-bookings?status=upcoming\|past&per_page=` | حجوزاتي (المدفوعة + المؤقتة السارية) + `meta` |
| GET | `consulting/user/consultation-bookings/{id}` | تفاصيل حجز — 404 لحجز غيرك |
| POST | `consulting/user/consultation-bookings/{id}/cancel` | إلغاء حجز **مؤقت غير مدفوع** فقط. المدفوع → 422 `not_cancellable` (يُسترد عبر الدعم) |

## 5. حجوزات المستشار 🆕 🔒

| Method | Path | الوصف |
|---|---|---|
| GET | `consulting/consultant/consultation-bookings?status=upcoming\|past&per_page=` | الحجوزات **المدفوعة** على استشاراتي، الأقرب أولًا، + `meta` + `counts: { upcoming, past }` |
| GET | `consulting/consultant/consultation-bookings/{id}` | التفاصيل — 404 لغير المستشار أو لحجز غير مدفوع |
| POST | `consulting/consultant/consultation-bookings/{id}/meeting-link` | Body: `meeting_link` (https فقط، ≤ 500) → يُشعر العميل. 422 `not_confirmed` إن لم يكن مؤكدًا |
| POST | `consulting/consultant/consultation-bookings/{id}/complete` | إنهاء الجلسة → يُشعر العميل. 422 `session_not_started` قبل الموعد، `not_confirmed` لغير المؤكد |

## 6. شكل الحجز (في كل المسارات أعلاه)

```json
{ "id": 418, "role": "client",
  "status": { "value": "confirmed", "label": "مؤكَّدة" },
  "consultation": { "id": 57, "title": "استشارة تسويق", "image": "https://…", "duration": 30 },
  "consultant": { "id": 12, "name": "…", "image": "…" },
  "client": { "id": 90, "name": "…", "image": "…" },
  "date": "2026-12-20", "from": "10:00", "to": "10:30",
  "starts_at": "2026-12-20T10:00:00+03:00", "ends_at": "2026-12-20T10:30:00+03:00",
  "amount": 200, "currency": "SAR", "paid_at": "…", "expires_at": null,
  "meeting_link": "https://meet…", "completed_at": null,
  "actions": { "can_pay": false, "can_cancel": false, "can_share_link": false, "can_complete": false },
  "created_at": "…" }
```

- `status.value`: `pending` (بانتظار الدفع) · `confirmed` · `expired` · `cancelled` · `completed`.
- `meeting_link` يظهر فقط للحجز المؤكد أو المكتمل.
- `date/from/to/starts_at` قد تكون `null` لاستشارة دُفعت بدون اختيار موعد.
- **اعرض الأزرار من `actions`** لا من حساباتك: `can_pay` → افتح `POST pay` بنفس `booking_id`.

## 7. طلبات الحجز المباشر مع مستشار (`booking-consultants`)

`POST consulting/consultants/consultations/{id}/approve|disapprove|finished` و`PUT consulting/consultants/consultations/requests/{id}`:
- **الآن تُشعر العميل** (انظر ملف الإشعارات).
- ⚠️ طلب يخص مستشارًا آخر يعيد **404** بدل 403.

## 8. التذكير

يعمل تلقائيًا على الخادم كل 5 دقائق: إشعار للطرفين قبل الموعد بساعة تقريبًا، مرة واحدة.

## المطلوب منك (الاستشارات)

1. خزّن `booking_id` من `book` وأرسله كـ `consultation_booking_id` في `POST pay`.
2. عالج `hold_expired` / `slot_taken` بإرجاع المستخدم لاختيار موعد.
3. أضف شاشتي «حجوزاتي» للعميل و«حجوزاتي كمستشار» (المسارات في 4 و5) مع أزرار من `actions`.
4. وجّه الإشعارات كما في `FRONT_CONSULTATION_NOTIFICATIONS.md`.

---

# Part 2 — Jawlat QA issues (backend reply, English as the QA document was)

For the front-end developer of `jawlat.riadiat.sa`. Base URL: `https://api.riadiat.sa/api/v1`.
🔒 = needs `Authorization: Bearer <token>` · 🔓 = public. Send `lang: ar|en` on every call.

Every list returns `{ data: [...], meta: { current_page, from, last_page, path, per_page, to, total } }`.
Every error returns `{ success: false, message, data }`, except validation (422), which returns
Laravel's `{ message, errors: { field: [msg] } }`.

| # | Item | Status |
|---|---|---|
| 1 | Contact form | **Fixed** |
| 2 | Newsletter | **Fixed** (backend half) + Frontend-only (URL) |
| 3 | Forgot / reset password | **Fixed** (security) — contract documented |
| 4 | Guide profile | Already supported |
| 5 | Guides listing | Already supported |
| 6 | Company dashboard | Already supported — gaps listed |
| 7 | Guide dashboard | Already supported — gaps listed |
| 8 | City guide data | Already supported (no fabricated values) |
| 9 | City experiences | **Fixed** — company experiences merged in |
| 10 | Homepage tours count | Already supported — now tied to the schedule by code + test |
| 11 | Terms & privacy | Blocked on content (API exists) |
| 12 | Login user enumeration | **Fixed** |
| 13 | Login rate limiting | **Fixed** |
| 14 | Visitor registration validation | **Fixed** |
| 15 | Landmark links | Frontend-only |
| 16 | Cancellation policy | Backend representation added; **decision needed** |
| 17 | Official contact details | Already supported — Blocked on admin settings |

---

## P0

### 1. Contact form — Fixed
**Findings.** The route was registered as `POST /contact-us` only; `POST /contact` had no route, so
the 404 handler answered `لم يتم العثور على البيانات المطلوبة.` The handler also stored
`$request->all()` with no validation (any column, including `status`/`id`, could be written).

**Backend changes.** `POST /contact` added as an alias of the same action; both now validate through
`ContactUsRequest` and store only validated fields; both throttled to 5/min per IP.

**Contract.** `POST /contact` (or `/contact-us`) 🔓
| field | rule |
|---|---|
| `name` | required, 2–50, letters (Arabic/English), spaces, `' . -` |
| `email` | required, email, ≤255 |
| `phone` | optional, 7–20 digits (`+`, spaces, `-` allowed) |
| `message` | required, 5–255 chars (the DB column is 255) |
| `contact_type_id` | optional, existing contact type id |

`200 { success: true, data: [], message: "تم ارسال البيانات بنجاح" }` · `422` validation · `429` throttled.

**Verification.** `ContactAndRegistrationValidationTest` — both URLs store, extra fields ignored, markup/invalid input → 422.
**Dependencies.** None. Admin reads messages in the existing contacts screen.

### 2. Newsletter — Fixed (backend) / Frontend-only (URL)
**Findings.** The canonical route is `POST /api/v1/newsletter`. The unversioned `/api/newsletter`
does not exist any more (the bare `/api` mount was removed). Our own `tours/home` response told you
to use `/api/newsletter` (`data.footer.newsletter.endpoint`) — that was our bug. Also, the welcome
mail was sent *before* saving, so a mail outage answered 500 and lost the subscription.

**Backend changes.** `footer.newsletter.endpoint` now returns `/api/v1/newsletter`; the email is saved
first and the welcome mail failure is only logged; throttled to 5/min per IP.

**Contract.** `POST /newsletter` 🔓 `{ email }` → `200 { success: true, message }` · `422` invalid or already subscribed (`errors.email`) · `429`.
**Frontend action.** Call `/api/v1/newsletter`.
**Verification.** `ContactAndRegistrationValidationTest` (subscribe, duplicate → 422, invalid → 422).

### 3. Forgot / reset password — Fixed
**Findings.** The flow exists and is **email-based** (the identifier is the account email; there is no
phone-based reset for website accounts). Two problems:
- `forget-password` returned the code itself in the body (`data.otp`) in every environment — anyone
  could reset any account knowing only its email.
- An unknown email answered `البريد الإلكتروني غير مسجّل` and a failed mail `delivery_failed`, both
  revealing whether the account exists.

**Backend changes.** One response for every case (registered or not, mail sent or not). `data.otp` is
returned **only** when `APP_ENV` is `local` or `testing`; in production `data` is `[]`.

**Flow (all 🔓):**
1. `POST /user/auth/forget-password` `{ email }` → always `200 { success: true, data: [], message: "إذا كان البريد الإلكتروني مسجّلًا لدينا فسيصلك رمز التحقق خلال دقائق." }`
2. Either `POST /user/auth/verify-code` `{ email, pin_code }` (opens a 15-min reset window) then
   `POST /user/auth/new-password` `{ email, new_password, new_password_confirmation }`,
   or directly `POST /user/auth/new-password` `{ email, pin_code, new_password, new_password_confirmation }`.
   Success `200 { success: true }`; invalid/expired/used code `200 { success: false, message: "رمز التحقق غير صالح أو منتهي الصلاحية" }` (status unchanged from before).

| rule | value |
|---|---|
| code | 4 digits, expires after 15 min, single use (cleared on use; reset window burned on use) |
| all tokens revoked after reset | yes |
| request limit (`forget-password`) | 3/min and 10/hour per email, 10/min per IP |
| verify limit (`verify-code`, `new-password`) | 5/min and 20/hour per email, 20/min per IP |
| 429 body | `{ success: false, message: "محاولات كثيرة، حاول مرة أخرى بعد N ثانية." }` + `Retry-After` header |

**Frontend action.** Stop reading `data.otp`. Show the generic message and the code input regardless of the answer. Handle 429.
**Dependencies.** The code goes by **email only** (`App\Notifications\EmailVerified`, mail channel).
Production needs `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`,
`MAIL_ENCRYPTION`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` (read by `config/mail.php`; timeout `MAIL_TIMEOUT`, default 10 s).
SMS (Twilio: `TWILIO_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`) is **not** used by password
reset — it only matters for phone verification at registration, where its failure is reported as a warning.
Residual: the mail is sent synchronously, so a registered email answers slower than an unknown one.

**Verification.** `UserAuthSecurityTest` — identical body for known/unknown email with no `otp` in production env; code works once; expired code refused.

### 4. Guide profile — Already supported
`GET /tours/guides/{id}` 🔓. Only **approved** guides with a live user account; any other id (pending,
rejected, unknown) → `404`. No email, phone, national id or documents are exposed; the licence shows
only when unexpired.
```json
{ "data": { "id": 12, "name": "نورة", "headline": "مرشدة تراثية", "photo": "https://…", "experience_label": "5–10 سنوات",
  "rating": 4.8, "reviews_count": 23, "license": { "number": "…", "status": { "value": "active", "label": "سارية" }, "expires_at": "2027-05-01" },
  "about": "…", "specialties": [{ "value": "heritage", "label": "تراث" }], "languages": ["العربية", "English"],
  "coverage_cities": ["الرياض"], "booking": { "title": "…", "options": [{ "id": 5, "label": "…", "price": 900, "currency": "SAR", "max_people": 6 }], "availability_note": "…", "price_note": "…" } | null,
  "tours": [{ "id": 5, "title": "…", "image": "…", "date_from": "2026-12-20", "duration": "3 ساعات", "location": "…" }] } }
```
Reviews: `GET /tours/guides/{id}/reviews?per_page=` 🔓 → `data[] {id, rating, comment, created_at, user{name,image}}`, `meta`, `summary{average,count}`.
Post a review: `POST /tours/guides/{id}/reviews` 🔒 `{ rating 1–5, comment? }` (10/min).
**Frontend action.** Replace the hard-coded `/guides/:id` content with this endpoint.

### 5. Guides listing — Already supported
`GET /tours/guides` 🔓 — approved guides only, paginated (default 12, `per_page` ≤ 50).
Filters: `region_id`, `specialty` (TourCategory value), `language`, `search` (name).
`data[] { id, name, title, city, photo, rating, reviews_count }` + `meta` + `filters { regions[], specialties[], languages[] }` (each option `{value,label,count}`).
Per city page: `GET /tours/regions/{id}/guides?per_page=` 🔓.

### 6. Company dashboard — Already supported, gaps listed
All 🔒, scoped to the token's **approved** company (another account → `403` with message
`هذه الشاشة للشركات السياحية المعتمدة فقط.`; another company's record → `404`). Lists are paginated.

| screen | endpoint |
|---|---|
| summary | `GET /company/dashboard` → `stats { month_revenue, currency, month_bookings, upcoming_tours, open_requests }`, `upcoming[]`, `latest_bookings[]`, `nav_badges` |
| requests | `GET /company/requests`, `GET /company/requests/{id}`, `POST /company/requests/{id}/offers` |
| bookings | `GET /company/bookings`, `GET /company/bookings/{code}`, `GET /company/bookings/{code}/travelers` |
| customers | `GET /company/customers` |
| payments | `GET /company/payments` |
| reports | `GET /company/reports?from=Y-m-d&to=Y-m-d` → `totals`, `by_month[]`, `top_tours[]` |
| reviews | `GET /company/reviews` |
| profile | `GET /company/profile`, `PUT|POST /company/profile` |
| experiences | `GET/POST /company/experiences`, `GET/PUT/DELETE /company/experiences/{id}`, `GET /company/experiences/options` |
| tours CRUD | `/network/tour-operator/*` |

Money uses only earned (paid, not refunded) bookings; counts include all paid/held bookings.
**Not supported (no data recorded):** payouts, balances, platform fees (`payments[].platform_fee` and
`payout_status` are always `null`), a list of the company's sent offers.

### 7. Guide dashboard — Already supported, gaps listed
All 🔒 under `/tours/guide/*`, approved guides only (pending → `403` `data.reason = pending_approval`;
not a guide → `403` `not_guide`).

| screen | endpoint |
|---|---|
| summary | `GET /tours/guide/dashboard` → `name, is_available, next_tour, month_earnings, client_requests, new_assignments, week[]` |
| availability | `POST /tours/guide/status`, `GET` / `PUT|POST /tours/guide/availability` |
| assignments | `GET /tours/guide/assignments`, `POST …/assignments/{id}/accept|decline` |
| requests | `GET /tours/guide/requests`, `GET …/requests/{id}`, `GET …/requests/{id}/offer-terms`, `POST …/requests/{id}/offers` |
| profile | `GET /tours/guide/account` |
| reviews | `GET /tours/guides/{id}/reviews` (public, by the guide's id) |

**Not supported:** earnings history / payouts (only `month_earnings`), per-tour performance report.
`requests` and `assignments` return full lists, not pages (they hold open items only).

### 8. City guide data — Already supported (frontend must stop hard-coding)
`GET /tours/regions/{id}/city-guide` 🔓 → `{ id, title, year, pages, price, currency, rating, buyers_count, contents[], preview_images[], discount }`.
- `buyers_count` = real paid purchases.
- `price` = the admin's price; `null` when not set.
- `pages`, `rating`, `discount` are **always `null`**: nothing stores them. Hide those lines; do not print `4.9 (312)` / `86 صفحة`.
- Region without a visible city page → `404`. Buy: `POST /tours/regions/{id}/city-guide/purchase` 🔒 `{ payment_method }`.

### 9. City experiences — Fixed
**Findings.** `GET /tours/regions/{id}/experiences` returned exhibitions only; companies' experiences
(`/company/experiences`) never reached the city page. A published experience of a company whose
approval was later withdrawn also stayed public.

**Backend changes.**
- The list now pages exhibitions **and** published company experiences of the region's cities together.
- An experience is public only while it is `published` **and** its company is approved (also applies to `GET /tours/experiences/{id}`).
- Additive keys: every card has `kind` (`"exhibition"` | `"experience"`); `filters.types` now also lists the experience types.

**Contract.** `GET /tours/regions/{id}/experiences` 🔓
| query | values |
|---|---|
| `type` | `exhibition`, `workshop`, `tasting`, `cultural`, `adventure`, `wellness`, `craft`, `other` (none = all) |
| `domain` | exhibition category id (experiences have no category, so a domain shows exhibitions only) |
| `search` | title, Arabic or English |
| `sort` | `soonest` (default), `newest`, `price_asc`, `price_desc` |
| `per_page` | 1–50 (default 12), `page` |

```json
{ "data": [
  { "kind": "exhibition", "id": 31, "type": { "value": "exhibition", "label": "معرض" }, "domain": { "value": 4, "label": "فنون" }, "title": "معرض الكتاب", "image": "https://…", "city": "منطقة الرياض", "date": "2026-12-10T00:00:00+03:00", "rating": null, "price": 100, "host": { "name": "…", "role": null, "photo": "…" } },
  { "kind": "experience", "id": 7, "type": { "value": "workshop", "label": "ورشة عمل" }, "domain": null, "title": "ورشة القهوة", "image": "https://…", "city": "الرياض", "date": "2026-12-11T18:00:00+03:00", "rating": null, "price": 50, "host": { "name": "نورة", "role": "رحلات نون", "photo": "…" } } ],
  "meta": { "total": 2, "…": "…" },
  "filters": { "types": [{ "value": "exhibition", "label": "معرض" }, { "value": "workshop", "label": "…" }], "domains": [{ "value": 4, "label": "فنون", "count": 1 }], "sorts": [{ "value": "soonest", "label": "الأقرب بدايةً" }] },
  "featured": [ /* exhibitions marked important, unchanged */ ] }
```
`422` on an unknown `type`/`sort`/`per_page` > 50; unknown region `404`.
On `soonest`, dated exhibitions come first: an experience repeats on a stored schedule, so SQL has no single date to order it by; its card still shows its next occurrence in `date`.
**Frontend action.** Open a card by `kind`: `exhibition` → existing exhibition page; `experience` → `GET /tours/experiences/{id}`. Ids of the two kinds can coincide — key cards by `kind + id`.
**Verification.** `TourListingTest` "يدمج تجارب الشركات المعتمدة…": merge, sort, type filter, search, pagination, draft / other-city / non-approved company excluded, 404 on the detail.

### 10. Homepage tours count — Already supported
**Findings.** `GET /tours/home` already returns the real number in `data.hero.stats.tours`; the `80`
is in the front-end. The counter used the same rule as the schedule but in a separate query.
**Backend changes.** The counter is now computed by the schedule service itself (`TourSchedule::total()`),
so it cannot drift from `GET /tours/schedule` → `meta.total` (published, still bookable on its own date or another departure).
**Frontend action.** Render `data.hero.stats.tours`.
**Verification.** `TourHomeTest` "يعدّ عداد الجولات…": draft and past tours not counted; equals the schedule's `meta.total`.

### 11. Terms & privacy — Blocked on content
The API exists and returns whatever the admin entered (HTML, formatting kept):
- `GET /terms?type=home` 🔓 → `{ type, data: [{ id, type, heading, description, … }] }`
- `GET /privacy?type=home` 🔓 → same shape.
`type` defaults to `home`. An empty `data: []` means **no row of that type exists** — the API is not
missing. Content is entered in the admin panel (الشروط والأحكام / سياسة الخصوصية). We cannot see
production data from here; if production also returns `[]`, the legal text has to be written and
entered by the business. If Jawlat needs its own text, agree a `type` value (e.g. `tours`) and
create rows with it — no code change needed. **We did not write any legal text.**

## P2

### 12. Login user enumeration — Fixed
Before: unknown email → `401 "لا يوجد حساب مرتبط بهذا البريد الإلكتروني"`, wrong password → `401 "Email Or Password Is Rong"`.
Now both → `401 { success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة", data: null }`, and an unknown email spends the same password-hash time as a wrong password.
Successful login and the "verify your email" / inactive-account answers (given only after a correct password) are unchanged.

### 13. Login rate limiting — Fixed
`POST /user/auth/login` now has its own limiter (it used to share 10/min per IP with registration):
| key | limit |
|---|---|
| email (lower-cased, trimmed) + IP | 5 attempts / minute |
| IP | 20 attempts / minute |
Over the limit → `429 { success: false, message: "محاولات كثيرة، حاول مرة أخرى بعد N ثانية.", data: null }` with `Retry-After` (seconds).
The same Arabic 429 body now applies to the OTP and registration limiters.
**Dependency.** Limits key on the client IP. If the site calls the API from its server (SSR proxy)
instead of the browser, every visitor shares one IP — the proxy must forward `X-Forwarded-For` and
the API must trust it (Laravel `trustProxies`, not configured today).
**Verification.** `UserAuthSecurityTest` — identical 401 body; 6th attempt → 429 with `Retry-After`, case-insensitive email; another email from the same IP still allowed.

## P3

### 14. Visitor registration validation — Fixed
Visitor sign-up is `POST /user/auth/register` (`user_type=1`, `user_subscription_id=1`); step checks use `POST /user/auth/register_validate`.
Guide/company sign-up (`POST /guide-registration/account`, `POST /company-registration/account`) got the same rules.
- `phone`: digits only (optional leading `+`), 7–15 digits, then the country pattern for `phone_code`
  (Saudi `966`: `5XXXXXXXX`, leading `0` accepted). `123` → `422 errors.phone: "رقم الجوال غير صحيح، أدخل من 7 إلى 15 رقمًا دون رموز أو مسافات."`; wrong pattern → `"رقم الجوال غير متوافق مع كود الدولة المحدد"`.
- `name`: 2–50 chars, letters of any script (Arabic, English), spaces, `' . -`; `<b>…`, digits → `422 "يجب أن يحتوي الاسم على حروف عربية أو إنجليزية ومسافات فقط."`.
The name is stored exactly as sent.
**Frontend action.** Show `errors.phone[0]` instead of "required" for a malformed number.
**Verification.** `ContactAndRegistrationValidationTest` "يرفض تسجيل الزائر…".

### 15. Landmark links — Frontend-only
Landmarks are `TourHighlight` rows with their own `id`. `GET /tours/home` (`city_highlights`) and
`GET /tours/highlights?kind=landmark&region_id=…` return each one with `id`, `region_id`, `city_id`,
`lat`, `lng`. All four Riyadh landmarks correctly carry the same `region_id` (Riyadh region), which is
why `/cities/{region_id}` sends them all to one page. To link a landmark to itself, use its `id`.
There is **no public website endpoint for one landmark** (the app has `GET /tours-app/landmarks/{id}`, 🔒).
If the site needs a landmark page, that is a new endpoint to request — not built.

### 16. Cancellation policy — needs a product decision
**Findings.** Each tour carries one of three policies, chosen per tour (`tours.cancellation_policy`),
and refunds are computed from it (`TourCancellationPolicy::tiers()`):
| value | label | rule |
|---|---|---|
| `flexible` | مرنة | 100% if ≥ 1 day before; else 0 |
| `moderate` | متوسطة | 100% if ≥ 7 days; 50% if 3–6 days; else 0 |
| `strict` | صارمة | 50% if ≥ 14 days; else 0 |
The tour page text (“مجاني قبل 7 أيام · 50% 3–6 أيام · لا استرداد خلال 48 ساعة”) is the `moderate`
summary. The `/refund` page text (“day tours 100% up to 48h”) does not come from the API and matches
none of the three policies.

**Backend changes (additive).**
- `GET /tours/{id}` → `cancellation_policy` gains `free_cancellation_days` and `tiers[] {min_days_before, refund_percent}` next to `value/label/summary`.
- New `GET /tours/cancellation-policies` 🔓 → `data[]` of the three policies in the same shape — for the `/refund` page.

**Frontend action.** Build `/refund` from `GET /tours/cancellation-policies` and the tour page from the tour's own `cancellation_policy`; drop the static text.
**Decision needed (product owner).** Whether "day tours 100% up to 48h" is a real rule. If it is, it is a new policy (or a change to `flexible`, which today is 24h) — we did not pick one.

### 17. Official contact details — Already supported, Blocked on admin
`GET /tours/home` → `data.footer.contact { phone, whatsapp, email, working_hours, tourism_license_number, app_store_url, google_play_url }` and `data.footer.social { twitter, instagram, youtube, linkedin, tiktok }`.
Values come from the admin panel → الإعدادات → "موقع الجولات" (`tours_phone`, `tours_whatsapp`,
`tours_email`, …). An unfilled key is `null` — hide that line. We did not enter any contact data.

---

## Tests run

| file | result |
|---|---|
| `tests/Feature/Api/UserAuthSecurityTest.php` (new) | 4 passed |
| `tests/Feature/Api/ContactAndRegistrationValidationTest.php` (new) | 3 passed |
| `tests/Feature/Api/TourListingTest.php` (+1 test) | 7 passed |
| `tests/Feature/Api/TourHomeTest.php` (+1 test) | passed |
| CompanyExperience, TourWebsite, TourPage, TourBooking, CompanyTourOperator, TourGuideDashboard, ToursApp, TourTraveller, GuideRegistration, CompanyRegistration, FcmPush, NafathWebLogin, PublicReadThrottle, ApiErrorBody | passed |
| `RegistrationNationalIdTest` | 1 failure, **pre-existing** (fails identically with the original `RegisterRequest`) |

## All endpoints for the Jawlat site

Prefix `/api/v1`. New or changed in this round marked ★.

**Public site 🔓**
- `GET /tours/home` · `GET /tours/highlights` · `GET /tours/schedule` · ★`GET /tours/cancellation-policies`
- `GET /tours/{id}` (★`cancellation_policy` keys added) · `GET /tours/{id}/related` · `GET /tours/{id}/guides` · `GET /tours/{id}/reviews` · `POST /tours/{id}/quote`
- `GET /tours/regions/{id}` · `/map` · `/guides` · ★`/experiences` · `/city-guide`
- `GET /tours/cities` · `GET /tours/cities/{id}` · `POST /tours/cities/{id}/nominations`
- `GET /tours/guides` · `GET /tours/guides/{id}` · `GET /tours/guides/{id}/reviews`
- `GET /tours/experiences/{id}` (★ hidden when the company is no longer approved)
- `GET /tours/planner` · `GET /tours/planner/suggestions` · `POST /tours/planner/suggestions` · `GET /tours/trip-requests/options`
- ★`POST /contact` · ★`POST /contact-us` · ★`POST /newsletter` · `GET /terms` · `GET /privacy`
- ★`POST /user/auth/login` · ★`POST /user/auth/register` · `POST /user/auth/register_validate` · ★`POST /user/auth/forget-password` · `POST /user/auth/verify-code` · `POST /user/auth/new-password` · `POST /user/auth/resend-code`
- ★`POST /guide-registration/account` · ★`POST /company-registration/account`

**Traveller 🔒**
- `POST /tours/{id}/bookings` · `POST|DELETE /tours/{id}/favorite` · `POST /tours/{id}/reviews` · `POST /tours/guides/{id}/reviews` · `POST /tours/suggestions/highlights`
- `GET /tours/my/dashboard` · `/my/bookings` · `/my/favorites` · `/my/notifications` · `/my/payments` · `/my/trip-requests` · `/my/guidebooks`
- `GET /tours/bookings/{code}` · `POST …/pay` · `POST …/cancel` · `PUT …/travelers` · `GET …/ticket` · `GET …/calendar`
- `GET|POST /tours/trip-requests` · `GET|PUT /tours/trip-requests/{code}` · `POST …/cancel` · `POST …/offers/{offer}/accept`
- `POST /tours/regions/{id}/city-guide/purchase` · `POST /tours/cities/{id}/guidebook` · `GET /tours/city-guide-orders/{code}`

**Guide 🔒** `/tours/guide/*` (item 7). **Company 🔒** `/company/*` (item 6).
