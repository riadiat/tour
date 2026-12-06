# API wiring: Postman collection vs. the app

I checked every request in `Riadiat_Tours.postman_collection (1).json` (47 in all) against the code. This report covers which endpoints were already wired, what I wired, and what is still left.

The production build (`pnpm build`) passes. `vue-tsc` isn't installed, so I couldn't run a separate type check.

## Already wired before this work

| Area | Endpoints |
|---|---|
| Home page | `tours/home`, `tours/highlights` |
| Tours list and tour detail | `tours/schedule`, `tours/:id`, `tours/:id/related`, `tours/:id/reviews` (read and post) |
| Checkout and booking | `tours/:id/quote`, `tours/:id/bookings`, `tours/bookings/:code`, `…/ticket`, `…/calendar` |
| Profile | `tours/my/dashboard`, `tours/my/bookings` |
| Login and registration | `user/auth/login`, `user/auth/verify-code`, `guide-registration/*`, `company-registration/*` |

## Round 1: what I wired

### City detail page (`/cities/[id]`)
The route id is the region id that the home page's cities section links with.
- **City name:** from the regions list in `tours/home`.
- **Landmarks and figures:** from `tours/highlights` (`kind=landmark` and `kind=figure`). The filter chips are built from the categories that come back.
- **Tours row:** from `tours/schedule`, searching by the city name. The "Book" button now opens the tour, and the hero shows the real number of available tours.
- **Fallback:** if a request fails, that section shows the old sample data.

### Footer (`AppFooter.vue`)
- Contact details, store links, social links, license number and newsletter text now come from the `footer` part of `tours/home`. Per the collection, a `null` value means hide that item.
- The newsletter form now actually subscribes, and shows a success or error message. It posts to the address the API gives in `footer.newsletter.endpoint`, which is currently `/api/newsletter` (outside `/api/v1`).

### Exhibitions section (`HomeExhibitions.vue`)
- Loads from `upcoming-event-tour` through a new `useUpcomingEvents` composable.
- Hides itself when there are no events. The section is still commented out in `pages/index.vue`.

## Round 2: gaps I missed the first time

`useBooking` already had API calls for `pay`, `cancel` and `travelers`, but no button used them. The action buttons on profile booking rows and on the "next trip" card also did nothing.

### Profile booking rows (`ProfileBookings.vue`)
These use the `action` field from `my/bookings`:
- `view_ticket` opens the booking page.
- `complete_payment` calls `POST tours/bookings/:code/pay` and redirects to the payment page.
- `rate` opens the tour's reviews section.

### Next trip card (`ProfileNextTrip.vue`)
- **Ticket and cancel:** open the booking page.
- **Add to calendar:** downloads the `.ics` file.
- **Contact the guide:** calls the guide. The button only appears once the API sends a phone number.

### Booking confirmation page (`/checkout/confirmed`)
- **New `CheckoutManage.vue` card:**
  - Shows the cancellation policy, the "free until" date and the refund amount if you cancel now. It asks you to confirm, then calls `POST …/cancel`.
  - For an unpaid booking it shows a "Complete payment" button and the payment deadline.
  - A cancelled booking shows the refund status.
- **"Traveler names" row:** opens a form with one field per companion (people booked minus one) and saves through `PUT …/travelers`.

### Shared helper
- A new `resumePayment()` in `useBooking` holds the payment redirect logic, so the profile and the booking page use the same code.

New text strings went into both `ar.json` and `en.json`.

## Still not wired (16 endpoints)

| Endpoint | Why |
|---|---|
| `tour-magazines`, `tour-magazines/:id` | No magazines page exists |
| `riadiat-tours` | No page uses it |
| `upcoming-event-tour/:id` | The list is wired, but there's no event detail page |
| `tour_types` | No component uses tour types |
| `network/tours` (current, past, upcoming) | No page uses it |
| `network/tour-operator` (list, view, create, edit, delete), `operator-upcoming-tours`, `operator-completed-tours`, `tour-statistics`, `tour-transportaion` | There are no company dashboard pages yet, only the layout. The collection also says several of these return a 500 error and not to wire them until the backend is fixed |
| `network/sign-as-tour` | No sign-up form for it (guide sign-up uses `guide-registration/*`, which is wired) |

## What the live API returns right now

- **Footer:** every footer field is `null`. Until these are filled in from the admin panel, the footer's contact column, store buttons, social links and license badge stay hidden.
- **City page:** the regions list is empty and `tours/highlights` returns an error for any region id. The city page keeps showing sample data until regions are added.
- **Events:** the list is empty.
- **Unchecked field names:** the field names for city landmarks and events come from the collection's descriptions. I couldn't check them against real data because those lists are empty.
- **Untested booking actions:** pay, cancel and travelers need a signed-in account with a real booking, so I haven't run them against the API.

## Pages with no endpoint in the collection
These still show sample data:
- **City page sections:** about, map, experiences and guides.
- **Other pages:** guide profiles, the city guide page, the planner, custom requests, profile favorites and notifications, and the guide dashboard.

## Note on the locale files
In round 1 I rewrote `ar.json` and `en.json` with a JSON tool, which spread every compact array over many lines. I reformatted both files back to HEAD's original layout and checked that their content didn't change. But any layout changes in your uncommitted edits to those two files were lost, so a few entries may be laid out differently from how you had them.

## Round 3: removed fake data from wired pages

Everything fed by an endpoint now shows only API data. When the API returns nothing, the section hides itself (or shows "no bookings") instead of filling in made-up content.

| Page | What was removed |
|---|---|
| Home | Fake hero stats, categories and counts, cities/landmarks (regions, counts, cards, a made-up host and date), featured tours, guides, testimonials and FAQ |
| Footer | Placeholder phone, WhatsApp, email, opening hours, license number, and `#` store and social links |
| Exhibitions | The sample expo cards |
| Tour detail | The whole sample tour (dates, guide, stops, reviews, FAQ, stay/transport/meals). A missing tour is now a **404**. Sections the API doesn't send are hidden |
| Checkout | The sample price rows, total, tour title, image and meta lines, and the sample account name, phone and email (now taken from the signed-in user) |
| Booking confirmation | The sample ticket, the fake QR icon, the sample "before the trip" text and the sample "nearby experiences" (now the tour's `city_tours` from `tours/:id/related`). No booking is a **404**; signed-out visitors go to login |
| Profile | The sample user, stats, next trip, bookings and fake nav counts. Signed-out visitors go to login |
| City detail | The sample name, landmarks, figures, tours and "12 tours available". A city id that isn't an API region is a **404** |

**Kept on purpose:**
- the home hero's landmark photos (decoration) and the generic marketing copy (how-it-works steps, join cards, newsletter text)
- sections with no endpoint, which still show sample content: the city page's about, map, experiences and guides; profile custom requests, favorites and notifications; guide profile; the planner and custom request pages

**Things to know:**
- **Empty pages for now:** the live API has no tours, regions, events, featured tours, testimonials or FAQ yet, so most of those sections are hidden. Every tour and city page is currently a 404.
- **Checkout guest sign-up is a placeholder:** the guest "create account + code" step isn't connected to the API (the collection has no checkout sign-up endpoint), and creating a booking needs a signed-in user. Guests should be sent to `/login`.
- **QR code removed:** the ticket's QR code was a generic icon. A real one needs a QR library to draw `ticket.qr_value`.
