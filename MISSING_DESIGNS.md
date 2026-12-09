# Missing Designs — Request for UI/UX

The screens below are linked from the live site (nav menus, buttons, "see more" links) but have **no design yet**. The frontend currently shows either a "Coming soon" placeholder, a 404, or a non-clickable menu item for each.

Please design every screen in **Arabic (RTL) first** and include an **English (LTR)** check. Use the existing design system (Cairo font, Calm Teal / Atelier Ember, light + dark). For each screen we also need: **empty state, loading state, error state, and mobile layout**.

Priority: **P1** = linked from a main menu / home page, users hit it today · **P2** = dashboard section · **P3** = nice to have.

---

## 1. Public website

| # | Page | URL | Where it's linked from | Today | Priority |
|---|------|-----|------------------------|-------|----------|
<!-- | 1.1 | Experiences — listing (all cities) | `/experiences` | Home → "Experiences" section → "See more" | 404 | P1 | -->
<!-- | 1.2 | Exhibitions — listing | `/exhibitions` | Home → "Exhibitions" section → "See more" | 404 | P1 |
| 1.3 | Exhibition — details | `/exhibitions/{id}` | Home exhibition cards, tour page "related exhibitions" | 404 | P1 |
| 1.4 | Workspaces / Places — listing | `/workspaces` | Home → "Places" section → "See more" | 404 | P1 |
| 1.5 | Workspace / Place — details | `/workspaces/{id}` | Place cards (they point to the listing for now) | Doesn't exist | P1 | -->
<!-- | 1.6 | City guide — purchase success | `/cities/{id}/guide/success` | After buying a city guide | "Coming soon" | P2 | -->

<!-- > Note: a per-city experiences page already exists (`/cities/{id}/experiences`). 1.1 is the **global** listing across all cities (filters by city/category). -->

## 2. Tourism company dashboard (`/company/...`)

These items are in the company sidebar but have no design. All currently show the "Coming soon" placeholder.

| # | Sidebar item | URL | Priority |
|---|--------------|-----|----------|
<!-- | 2.1 | Dashboard home (overview: KPIs, latest requests, upcoming bookings) | `/company` | P1 | -->
<!-- | 2.2 | My tours — list (only "Add new tour" is designed) | `/company/tours` | P1 | -->
<!-- | 2.3 | Bookings — list (only booking details is designed) | `/company/bookings` | P1 | -->
<!-- | 2.4 | Customers | `/company/customers` | P2 | -->
<!-- | 2.5 | Reviews | `/company/reviews` | P2 | -->
<!-- | 2.6 | Settings (company profile, users, bank info) | `/company/settings` | P2 | -->
<!-- | 2.7 | Help / Support | `/company/help` | P3 | -->

> Already designed (no action needed): Requests, Request → Send offer, Booking details, Booking → Travelers, Add new tour, Payments, Reports.

## 3. Tour guide dashboard (`/guide`)

Only the dashboard **home** is designed. Every other sidebar item is non-clickable.

| # | Sidebar item | Priority |
|---|--------------|----------|
| 3.1 | Assignments (list + assignment details; accept / decline confirmation) | P1 |
| 3.2 | Client requests (list + request details) | P1 |
<!-- | 3.3 | My tours | P2 | -->
| 3.4 | Calendar / Availability | P2 |
| 3.5 | Earnings (balance, history, withdrawals) | P2 |
<!-- | 3.6 | My account / public profile edit | P2 | -->
| 3.7 | Settings | P3 |
| 3.8 | Help / Support | P3 |

## 4. Visitor profile (`/profile`)

The profile page and the "My bookings" tab are designed. The other sidebar items do nothing when clicked.

| # | Sidebar item | Priority |
|---|--------------|----------|
| 4.1 | Custom requests (full list + request details / offers received) | P1 |
| 4.2 | Favorites (full list) | P2 |
| 4.3 | Payments & invoices (list + invoice view / download) | P2 |
| 4.4 | Notifications (full list + preferences) | P2 |
| 4.5 | My details (edit name, phone, email, password) | P1 |


## 5. Small items

| # | Item | Where | Priority |
|---|------|-------|----------|
| 5.1 | App Store / Google Play links — need final store badges + real links | Home → download banner | P3 |

---

**Deliverables per screen:** Figma frames for desktop (1440) + mobile (390), RTL + LTR, light + dark, plus empty / loading / error states.

**Questions?** Contact the frontend team. Once a screen is ready, please share the Figma link next to its number in this list.
