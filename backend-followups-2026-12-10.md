# Jawlat Backend Follow-ups: Retest of 2026-12-10

**For:** Backend team
**From:** QA retest after the new endpoints were wired (localhost:3000)
**Accounts used:** test company "شركة اختبار QA للسياحة" and test visitor "زائرة معدلة"

---

## ✅ Verified working

**Offer cycle**
- `POST company/requests/{id}/offers` returns 201. The offer object includes `provider.type = company`, the licence number and `license_verified`.
- `POST tours/trip-requests/{code}/offers/{id}/accept` returns 200, and on acceptance:
  - it creates custom booking **CB-2026-0001** with status `awaiting_deposit`;
  - it auto-declines the other offer (the guide's offer → `declined`, "غير مختار").
- The company receives "قبل العميل عرضك…".

**Company requests**
- `company/requests` and `company/requests/{id}` now return `city`, `travelers`, `dates_flexible`, `offers_count`, `status`, `can_offer` and `my_offer`.

**Other company endpoints**
- `company/offers` with `meta.counts`.
- `company/profile` enriched: country, city, destinations, licence status and `expires_in_days`.
- `company/bank-account`.
- `company/reports`.
- The licence-expiry notification ("رخصتك السياحية تنتهي بعد 14 يوم").

**Support**
- `tours/support/*`: categories per role (visitor 8, company 11), create, list, thread, reply, close, reopen.
- Errors return the right codes: 409 for a reply to a closed ticket, 404 for another user's ticket, and 422 field errors in Arabic.

---

## 1. Company notification settings return visitor items (MEDIUM)

`GET company/notification-settings` returns the visitor list:
- `booking_payment` with "لا يمكن إيقافها لأنها تخص حجزك";
- `trip_reminder`;
- `custom_offers`;
- `new_tours` ("جولات جديدة في مدنك المفضلة").

**Expected:** company-specific keys, for example:

| key | label (AR) | channels | locked |
|---|---|---|---|
| `new_matching_request` | طلب عميل جديد يطابق وجهاتك | إشعار + إيميل | no |
| `offer_accepted` | قبول العميل لعرضك | إشعار + إيميل | **yes** |
| `offer_expiring` | عرضك قارب ينتهي | إشعار | no |
| `booking_events` | حجز جديد / إلغاء / دفع عربون | إشعار + إيميل | **yes** |
| `licence_expiry` | قرب انتهاء الترخيص | إشعار + إيميل | **yes** |
| `payouts` | تحويل المستحقات | إيميل | no |
| `support_replies` | رد فريق الدعم | إشعار | no |

`PUT` must accept only these keys, and must return 422 when someone tries to turn off a locked one.

## 2. No acceptance confirmation to the visitor (MEDIUM)

After accepting offer 3, the company got "قبل العميل عرضك…", but the visitor's `user/notifications` only shows the earlier "وصلك عرض جديد" items.

**Add:** a notification to the visitor on acceptance:
- **Title:** "تم قبول العرض"
- **Body:** "رحلتك CB-2026-0001 مع شركة اختبار QA للسياحة بانتظار العربون، وفريقنا بيتواصل معك."
- **Data:** `{ type: "custom_booking", code }`

Also confirm that the declined provider (the guide) is notified: "اختار العميل عرضاً آخر على الطلب RQ-…". QA hasn't verified that yet.

## 3. Company tours (HIGH)

- The frontend currently lists company tours from `GET network/tour-operator`. The name suggests a Riadiat network endpoint (a tour-operator directory), not "my tours". Please confirm what it returns. If it isn't the company's own tours, provide `GET company/tours`.
- `company/tours` → **404**, `company/tours/options` → **404**.
- **There's no create endpoint**, so the "إضافة جولة أو تجربة" page is still "coming soon". Companies can't publish anything.
- **Needed:**
  - `GET/POST company/tours`;
  - `GET/PUT/DELETE company/tours/{id}`;
  - `POST company/tours/{id}/submit`, `/pause`, `/resume`;
  - `POST company/tours/{id}/media`;
  - `GET/POST/DELETE company/tours/{id}/schedules`;
  - `GET company/tours/options`.

  Full spec in `missing-backend-company-cycle.md` §3.
- **Experiences:** `company/experiences` now answers 401 without a token, so the route exists. Please tell us what it accepts (methods and fields). The "إضافة تجربة" form stays disabled until we have the spec.

## 4. Still missing (404)

Checked on 2026-12-10 without a token. A 401 or 405 means the route exists; a 404 means it doesn't.

| Endpoint | Used for |
|---|---|
| `company/team` (+ invitations) | Settings → "الفريق والصلاحيات" and "+ دعوة عضو" |
| `company/documents` (POST/DELETE) | Settings → "+ رفع وثيقة" and "تجديد الرخصة" |
| `company/payouts` (GET/POST) | Payments page, withdrawal requests. Also fill `platform_fee` and `payout_status` in `GET company/payments` |
| `POST company/bookings/{code}/cancel` | Booking page → cancel a booking. Body `{ reason }`. Apply the refund rules, and return refusals as `422` with `reason` |
| `GET/PUT tours/guide/availability/weekly` | Guide calendar → weekly hours. Per weekday `{ weekday (0 = Sunday), enabled, from "HH:mm", to "HH:mm" }` |
| `GET/PUT tours/guide/preferences` | Guide calendar → booking preferences `{ min_notice_hours, max_tours_per_day, city_ids[] }` |
| `POST tours/guide/calendar/google` | Optional. The guide calendar's "مزامنة" button: Google OAuth sync, or an `.ics` feed URL instead |
| `tours/support/faqs` | Optional. FAQs per role |
| `tours/my/invoices` | Only if invoices aren't covered by `tours/my/payments/{code}/invoice`; otherwise ignore |

**Guide private tours (please confirm):** `GET tours/guide/tours` exists, but the frontend has nothing to call for creating or managing the guide's own tours. A request without a token can't tell whether a POST route exists, so please confirm whether these exist or are planned. Until they ship, "+ إضافة جولة" and the row actions on `/guide/tours` stay disabled.
- `POST tours/guide/tours`
- `PUT tours/guide/tours/{id}`
- `POST tours/guide/tours/{id}/pause` and `/resume`

Ideally these use the same shape as `company/tours` (§3).

## 5. Offer status label from the company's side (LOW)

`POST company/requests/{id}/offers` and `company/offers` return `status.label = "بانتظار ردك"`, which is the customer's wording. From the provider's side it should be "بانتظار رد العميل" (`progress.label` already says this). Use provider-side labels on provider endpoints.

## 6. `offers_count` after sending (LOW)

Check that `offers_count` on `company/requests/{id}` updates after the company sends an offer: the request page still showed "عدد العروض 1" with two offers. This may be frontend caching; please confirm the API value.

## 7. Validation message suffix (LOW)

The top-level 422 `message` ends in English, for example "…على الأقل 5 حروفٍ/حرفًا **(and 2 more errors)**". Set the Arabic translation for Laravel's "and :count more errors", or return only the first error as `message`.

## 8. Ticket status after a user reply (LOW, confirm)

A user reply on a ticket that support hasn't answered yet keeps it `open`. That's fine if it's intended. Once support has replied (`answered`), a user reply should move it to `pending` ("بانتظار فريق الدعم"). Please confirm.

## 9. Banks list (LOW)

`user/banks` (or the frontend list) includes "سامبا". SAMBA merged into the Saudi National Bank (الأهلي) in 2021. Remove it, or mark it inactive.

## 10. Unauthenticated requests through the proxy return HTML (LOW)

Without `Accept: application/json`, protected routes answer **302 → /admin/login** (HTML) instead of **401 JSON**. Return 401 JSON for every `/api/v1/*` route regardless of the Accept header, so expired sessions are handled consistently.

## 11. Company booking page: the response shape isn't confirmed (MEDIUM)

`GET company/bookings/{code}` and `GET company/bookings/{code}/travelers` exist (401 without a token), but their fields aren't documented. The frontend therefore shows "coming soon" on `/company/bookings/{code}` and `/travelers`. Please send a sample response for each, or confirm these fields:

- **Booking:** `code`, `tour { id, title, city }`, `request_code?`, `date_from`, `date_to`, `travelers_count`, `status { value, label }`, `total`, `deposit_rate`, `timeline[] { key, label, date, state }`, `tasks[] { key, title, detail, done }`, `program[]` (lines), `customer { name, phone, contact_method { value, label } }`.
- **Travelers:** `index`, `name`, `category { value, label }`, `id_uploaded`, `phone`, `needs`, `room`, `complete`.

Please also confirm that `GET company/custom-bookings/{code}` (CB-2026-0001) uses the same shape. If it doesn't, please send its fields too.

---

## Not yet verified (needs the guide account)

- `tours/guide/offers`, `tours/guide/payouts`, `tours/guide/bank-account`, `tours/guide/reviews`. All return 403 for a company account, which is correct.
- The guide's notification when their offer wasn't chosen.
