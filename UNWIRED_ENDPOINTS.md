# Endpoints not wired yet

Date: 2026-12-06. Checked against the backend routes on `origin/main` and against every API call in `app/`. All other endpoints in `tours-website-frontend.md` are wired. The favorite heart (`tours/{id}/favorite`) and editing or cancelling a custom request (`tours/trip-requests/{code}`, `PUT`, `/cancel`) were wired afterwards.

## 1. Exist on the backend, but the site doesn't call them

| Endpoint | Why it isn't wired | What would wire it |
|---|---|---|
| `GET tours/{id}/guides` | The tour page gets its guides from `presenters.items[]` in `GET tours/{id}`. | Nothing, unless a separate guides list is needed. |
| `GET tours/cities`, `GET tours/cities/{id}` | The city page uses region ids (`tours/regions/{id}`) instead. | Nothing. This is the older city-id API. |
| `POST tours/cities/{id}/nominations` | Suggestions go through `POST tours/suggestions/highlights` instead. | Nothing. |
| `POST tours/cities/{id}/guidebook` | The guide is bought through `POST tours/regions/{id}/city-guide/purchase` instead. | Nothing. |
| `GET upcoming-event-tour/{id}` | The list is wired, but there is no event detail page. | An event page (`/events/[id]`). |
| `GET tour-magazines`, `GET tour-magazines/{id}` | There is no magazines page. | A magazines page. |
| `GET riadiat-tours` | No page uses it. | — |
| `GET tour_types` | No component uses it. The tours list uses `filters.categories` from `tours/schedule`. | — |
| `GET network/tours` (current, past, upcoming) | No page uses it. The profile uses `tours/my/bookings`. | — |
| `GET network/operator-upcoming-tours`, `GET network/operator-completed-tours`, `GET network/tour-statistics` | The company dashboard uses `company/dashboard` and `company/reports` instead. | Nothing. |
| `POST network/sign-as-tour` | Guide sign-up uses `guide-registration/*`. | Nothing. |

Aliases that do the same job as an endpoint the site already calls (no change needed):
- `GET/PUT tours/my/notifications`: the site uses `tours/my/notification-settings`.
- `GET tours/trip-requests`: the site uses `tours/my/trip-requests`.
- `GET tours/planner` and `GET tours/planner/options`: the site uses `tours/trip-requests/options`.
- `GET tours/planner/suggestions`: the site uses the `POST`.
- `GET tours/my/guidebooks/{code}/download`: the city guide success page uses `tours/city-guide-orders/{code}/download`. The profile uses this one.

## 2. The site calls them, but they don't exist on the backend

| Endpoint | Where | Effect |
|---|---|---|
| `POST partner-requests` | `usePartner.ts`, `/partner` | The partner form always fails. The backend needs to say what the form should store. |
| `POST company/experiences` | Company "add experience" form | The form shows a notice and its submit button is disabled. |

## 3. Features with no endpoint yet

These screens show "coming soon" or are hidden:

- **Guide dashboard:**
  - "My tours": the page is built on `GET tours/guide/tours` and shows "coming soon" while it returns 404. Adding, editing, completing and activating a private tour are disabled.
  - "My account": `/guide/account` reads `GET tours/guide/account` and saves with `POST tours/guide/account` (multipart). Until that POST exists, saving shows "not available yet". Licence renewal and certificate upload buttons are disabled. The public link and "Preview public profile" need the guide's public `id` (#7).
  - Earnings: the page is built on `GET tours/guide/earnings` (+ `GET/POST tours/guide/payouts`) and shows "coming soon" while it returns 404.
  - Licence renewal, editing the profile, and settings.
- **Company dashboard:**
  - Payouts: `platform_fee` and `payout_status` are always `null`, so those columns are hidden.
  - Cancelling a booking.
  - Messaging or reminding a customer.
  - Requesting a payout.
- **Experiences:**
  - Booking an experience.
  - Any experience type other than exhibitions.
  - Domain and rating (always `null`).
- **City guide:**
  - Gifting a guide.
  - The discount (`discount` is always `null`).
  - Coupons (not supported on guides).
- **Guide profile:** "Message the guide".

## 4. Backend gaps found while wiring

- **`tours/guide/account` has no `id`:** the guide dashboard finds the guide's public id by searching `tours/guides?search=<name>` to load their reviews. Please add `id` to the response.
- **`tours/guide/account` ratings are empty:** `rating` and `reviews` are always `null`, so the dashboard takes them from the reviews summary instead.
- **No single guide request:** there is no `GET tours/guide/requests/{id}`. The offer page reads the request from the list.
- **City guide payment return:** the gateway has to send the buyer back to `/cities/{id}/guide/success`. Until it does, the order number is kept in a cookie (`city_guide_order_{regionId}`).
- **Company tour edit form:** `network/tour-operator/{id}` doesn't return `departures`, `children_price` or `tour_transportation_id`. The edit form reads departures from the public `tours/{id}`, which returns 404 for draft tours.
