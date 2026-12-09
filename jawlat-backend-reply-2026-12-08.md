# Jawlat — backend reply to "Missing Backend Endpoints" (2026-12-08)

**Base:** `https://api.riadiat.sa/api/v1` · **Postman:** `docs/postman/Riadiat_API_organized.postman_collection.json` → `00 · Auth`
**Status:** written and tested locally. **Not deployed yet**: the two new endpoints will answer `404` on the live server until we deploy. Everything marked "already exists" is live today.

The full contract for the tours website is still `docs/tours-website-frontend.md`. Most of the "likely missing" items are documented there under different paths.

**Every request:** send `Accept: application/json` and `lang: ar`. See §4.4.

---

## 1. New

### 1.1 Visitor sign-up: `POST /user/auth/visitor/request-code` 🔓 — P0

```http
POST /user/auth/visitor/request-code
{ "email": "user@example.com", "name": "سارة محمد" }
```

| Code | When | Body |
|---|---|---|
| `200` | The fields are valid. **The response is identical** whether the email is new, already registered, or disabled. | `data: { type: "verify_code", verification_required: true, verification_channel: "email", email, expires_in: 900 }` |
| `422` | `email` or `name` is missing or invalid. `name` is 2–50 characters. | `errors.email`, `errors.name` (Arabic) |
| `429` | 3 per minute and 10 per hour per email; 10 per minute per IP. | Arabic message and `Retry-After` |

- **New email:** creates a visitor account (no password, IBAN or bank fields) and emails a 4-digit code, valid for 15 minutes.
- **Existing email:** emails a code to the account and keeps its name. The same form therefore signs a returning visitor in.
- **Disabled account:** no code is sent. The response is the same.

**Next step (unchanged):** `POST /user/auth/verify-code { email, pin_code }` returns the token in `data.token`.

**What to change:** set `visitorSignupAvailable = true`. Don't tell the user whether the email "exists": the backend hides this on purpose.

### 1.2 Logout: `POST /user/auth/logout` 🔒 — P0

Revokes **this device's** token on the server and clears its push token. The account's sessions on other devices stay signed in.

| Code | When |
|---|---|
| `200` | Signed out. |
| `401` | The token was already invalid. Treat this as signed out as well. |

**What to change:** call this endpoint first, then delete the cookie.

---

## 2. Already exists, under a different path

| Your item | Real path | Notes |
|---|---|---|
| Forgot password | `POST /user/auth/forget-password { email }` | Note the spelling: **forget**. Same response whether or not the email exists. Emails a 4-digit code. |
| Reset password | `POST /user/auth/new-password { email, pin_code, new_password, new_password_confirmation }` | The fields are `new_password*`, not `password*`. Min 8 characters. Signs out every device. A wrong or expired code returns **200** with `success: false`, so check `success`, not the status code. |
| "Me" | `GET /user/me` 🔒 | `{ id, name, email, phone_code, phone, image, locale, type }`. `type` is `visitor` / `guide` / `company`. For a guide's or company's registration progress, use `GET /guide-registration` or `GET /company-registration`. ⚠️ `POST /user/me` is a different, older endpoint; don't use it. |
| Update my profile | `PUT /user/me` 🔒 `{ name?, email?, phone_code?, phone?, locale?, image? }` | Uploading a photo is multipart, so send `POST /user/me` with `_method=PUT`. |
| Guides list | `GET /tours/guides?region_id=&specialty=&language=&search=&per_page=` | Paginated. |
| Guide public profile | `GET /tours/guides/{id}` · `GET /tours/guides/{id}/reviews` | Returns `404` for an unknown id or a guide who isn't approved. |
| My bookings | `GET /tours/my/bookings?tab=upcoming\|past\|cancelled` 🔒 | Details: `GET /tours/bookings/{code}`. Summary counts: `GET /tours/my/dashboard`. |
| My favourites | `GET /tours/my/favorites` · `POST /tours/my/favorites { type: "tour", id }` · `DELETE /tours/my/favorites/tour/{id}` 🔒 | Shortcut from a tour page: `POST`/`DELETE /tours/{id}/favorite`. |
| My trip requests and offers | `GET /tours/trip-requests` · `GET /tours/trip-requests/{code}` 🔒 | Each request carries `offers[]`, `offers_count` and `offers_deadline`. Accept an offer with `POST /tours/trip-requests/{code}/offers/{offer}/accept`. Uses the request **code**, not the id. |
| Company dashboard | `/company/dashboard`, `requests`, `requests/{id}`, `requests/{id}/offers`, `bookings`, `bookings/{code}`, `customers`, `reports`, `reviews`, `payments`, `profile`, `experiences` 🔒 | Approved company only; anyone else gets `403`. Tours are created on `/network/tour-operator`. See §7 of `tours-website-frontend.md`. |
| Guide dashboard | `/tours/guide/dashboard`, `status`, `assignments`, `assignments/{id}/accept\|decline`, `requests`, `requests/{id}`, `requests/{id}/offers`, `availability`, `account` 🔒 | Approved guide only; anyone else gets `403`. See §6 of `tours-website-frontend.md`. |

---

## 3. Confirmed working, as you found

`GET /guide-registration` (use it to resume the wizard after a refresh), `POST /guide-registration/account`, `PUT /guide-registration/profile`, `POST /user/auth/verify-code`, `POST /user/auth/login`, and `GET /tours/home`, `/tours/schedule`, `/tours/{id}`, `POST /tours/{id}/quote`.

---

## 4. Your other findings

### 4.1 `resend-code` for an unknown email ✅ fixed (local)
It used to say "the activation code is being sent" even when there was no account. It now says the same thing in both cases: "إذا كان البريد مسجّلًا ولم يُفعَّل بعد فسيصلك كود التفعيل خلال دقائق." The keys and the `200` status are unchanged. Nothing is sent to an unknown email, and the response must stay the same in both cases so nobody can probe which emails are registered.

### 4.2 `GET /user/profile` is public — intended
It is the public list of Riadiat trainers used by the main site. It is not "my profile"; for that use `GET /user/me`. It returns no email or phone. We won't rename it because a live front-end reads it.

### 4.3 Duplicate countries and cities — data, not code
These rows are referenced by existing users and bookings, so they can't simply be deleted. They will be merged from the admin panel. Until then, de-duplicate by name on the client if needed. We'll tell you when the cleanup is done.

### 4.4 English validation messages — send `lang: ar`
The API follows the request language. Your browser sends `Accept-Language: en-US`, so you got English. Send the header **`lang: ar`** on every request; it takes priority over `Accept-Language`. All messages, including validation, then come back in Arabic.

### 4.5 `/terms` and `/privacy` are empty — content, not code
Both exist: `GET /terms?type=…` and `GET /privacy?type=…`. The default `type` is `home`. The Jawlat text hasn't been entered in the admin panel yet; we'll tell you which `type` to use once it is.

---

## 5. Summary

| Priority | Item | Status |
|---|---|---|
| P0 | Visitor request-code | ✅ new (§1.1), pending deploy |
| P0 | Logout | ✅ new (§1.2), pending deploy |
| P1 | Forgot and reset password | ✅ already exists (§2) |
| P1 | Me and update profile | ✅ already exists (§2) |
| P1 | resend-code false success | ✅ fixed (§4.1), pending deploy |
| P2 | Guides list and profile, bookings, favourites, trip requests | ✅ already exists (§2) |
| P2 | Arabic messages | ✅ send `lang: ar` (§4.4) |
| P2 | Countries/cities cleanup, terms/privacy content | ⏳ data and content on our side |
| P3 | Company and guide dashboards | ✅ already exists (§2) |
