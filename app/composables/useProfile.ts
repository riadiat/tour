/**
 * Data for the account dashboard (`/profile`).
 *
 * Live (from the collection): the greeting, stats, next-trip hero and booking
 * tab counts (GET tours/my/dashboard) and the bookings list (GET
 * tours/my/bookings?tab=). Nothing there falls back to sample content — an
 * empty or failed response renders empty.
 *
 * Favorites come from the dashboard (`favorites { count, items }`). Custom
 * requests come from `GET tours/my/trip-requests`, which returns every status
 * (open, accepted, expired, cancelled) with each request's `offers[]` inline
 * (shapes checked against live data 2026-12-09). The dashboard's own
 * `trip_requests.items` is open-only, so it isn't used. No demo content is
 * shown to real users: empty data renders the sections' empty states.
 *
 * Notification preferences (`useNotificationSettings`) and payments
 * (`useMyPayments`) load in their own components. Reusable UI chrome lives in
 * i18n under `profile.*`.
 */

export interface ProfileUser {
  name: string;
  phone: string;
  /** "Unified Riyadiat account" pill under the name; empty → hidden. */
  badge: string;
}

export interface ProfileStat {
  value: string;
  label: string;
}

export interface ProfileNavItem {
  /**
   * What the item opens: a section (`bookings` = the dashboard, `requests`, `trips`,
   * `favorites`, `payments`, `notifications`, `help`, `details`) or an action
   * (`language`, `logout`).
   */
  key?: string;
  /** Sections are links (`/profile?section=…`), so they can be deep-linked. */
  to?: import("vue-router").RouteLocationRaw;
  icon: string;
  label: string;
  /** Trailing count / offers pill. */
  badge?: string;
  badgeTone?: "teal" | "orange";
  active?: boolean;
  danger?: boolean;
}

export interface NextTripAction {
  /** `cancel` | `guide` | `calendar` | `ticket` — what the button does. */
  key?: string;
  label: string;
  /** The filled accent CTA; the rest render as translucent outlines. */
  primary?: boolean;
}

export interface NextTrip {
  countdown: string;
  title: string;
  /** Inline fact chips: travellers · location · date. */
  facts: string[];
  booking: string;
  image: string;
  actions: NextTripAction[];
  /** Booking code (live data only) — the actions need it. */
  code?: string;
  /** Guide phone, shown by the API only once payment is confirmed. */
  guidePhone?: string | null;
}

export interface BookingTab {
  /** `upcoming` | `past` | `cancelled` — the `tab` query the list is fetched with. */
  value?: string;
  label: string;
  active?: boolean;
}

export type BookingStatusTone = "confirmed" | "pending" | "neutral";

export interface Booking {
  id: string;
  title: string;
  status: string;
  statusTone: BookingStatusTone;
  meta: string;
  price: string;
  image: string;
  actionLabel: string;
  /** Orange filled CTA (e.g. "complete payment") vs teal outline. */
  actionPrimary?: boolean;
  /** API row action: `view_ticket` | `complete_payment` | `rate` | null. */
  action?: string | null;
  /** Tour id — used by the `rate` action to open the tour's reviews. */
  tourId?: number;
}

export interface CustomOfferStop {
  time: string;
  title: string;
}

export interface CustomOffer {
  /** Offer id for `POST tours/trip-requests/{code}/offers/{id}/accept`. */
  id: string;
  /** This offer was accepted (by status, or as the request's accepted offer). */
  accepted: boolean;
  /** Declined / expired: shown dimmed, no accept button. */
  inactive: boolean;
  /** The API's own flag; `false` hides the accept button. */
  canAccept: boolean;
  name: string;
  /** "Licensed tour guide" (the API's `provider.label`). */
  providerLabel: string;
  photo: string;
  /** Licence number present → "licensed" badge. */
  licensed: boolean;
  /** "⭐ 4.8", or "" when the provider has no rating (the API sends none yet). */
  rating: string;
  /** Public guide page; empty until the API sends `provider.id`. */
  profileTo: string;
  /** Price per person, formatted. */
  price: string;
  /** Group total, formatted ("" when unknown). */
  total: string;
  /** "Full day" (the API sends it as `accommodation`). */
  duration: string;
  program: CustomOfferStop[];
  included: string[];
  excluded: string[];
  /** "Free cancellation up to 3 days before", or "". */
  cancellation: string;
  /** "Valid until Friday, 11 December", or "". */
  validUntil: string;
}

/** Profile tabs: still taking offers · an offer was accepted · expired/cancelled/closed. */
export type CustomRequestState = "open" | "accepted" | "ended";

export interface CustomRequest {
  code: string;
  /** Human request number, e.g. "RQ-2026-0002" (`reference`, fallback `code`). */
  reference: string;
  state: CustomRequestState;
  /** Status pill, e.g. "🎉 3 offers arrived" / "⏳ Waiting for offers" / "✅ Accepted". */
  countdown: string;
  title: string;
  meta: string;
  /** "February 2027 (flexible ± 3 days)" / "12 – 14 February 2027". */
  dates: string;
  /** "3 adults · 1 child". */
  party: string;
  /** Head count the offer total is priced for. */
  people: number;
  /** The request has children and offers carry no separate child price. */
  childrenIncluded: boolean;
  offers: CustomOffer[];
  offersCount: number;
  /** An offer is accepted (the others were declined): no more accept buttons. */
  closed: boolean;
  /** The custom trip the accepted offer created (`CB-2026-0001`), or null. */
  booking: { code: string; status: string; label: string } | null;
}

export interface NotificationPref {
  id: string;
  title: string;
  meta: string;
  enabled: boolean;
  /** Booking / payment messages can't be switched off. */
  locked?: boolean;
}

export interface Favorite {
  id?: number;
  title: string;
  price: string;
  image: string;
}

export interface ProfileData {
  user: ProfileUser;
  stats: ProfileStat[];
  nav: ProfileNavItem[];
  /** `null` when the account has no upcoming trip (hide the hero). */
  nextTrip: NextTrip | null;
  bookingTabs: BookingTab[];
  bookings: Booking[];
  /** Dashboard card: the latest open request, else the latest accepted one, else `null`. */
  customRequest: CustomRequest | null;
  /** Every custom request, newest first (the "My custom requests" section). */
  customRequests: CustomRequest[];
  favorites: Favorite[];
  favoritesCount: number;
}

/* ── GET tours/my/dashboard + tours/my/bookings response shapes ─────────────
 * The dashboard header, stats, next-trip hero and tab counts come from
 * /dashboard; the paginated list comes from /bookings?tab=. Both endpoints
 * need a bearer token — the page sends signed-out visitors to /login.
 * ------------------------------------------------------------------------- */
interface ApiBooking {
  id: number;
  code: string;
  status?: { value: string; label: string };
  display_status?: { value: string; label: string };
  tour?: { id: number; title: string; image: string };
  trip_date?: string | null;
  starts_at?: string | null;
  participants?: { adults: number; children: number; total: number };
  total?: number | string | null;
  action?: string | null;
}
interface ApiBookingsResponse {
  data: ApiBooking[];
  meta?: unknown;
}
interface ApiNextTrip {
  code: string;
  days_until?: number;
  tour?: { id: number; title: string; image: string };
  trip_date?: string | null;
  starts_at?: string | null;
  participants?: { adults: number; children: number; total: number };
  before_trip?: {
    meeting_point?: { name: string } | null;
    guide?: { name: string; photo?: string; phone?: string } | null;
  };
}
interface ApiDashboard {
  user?: { name: string; phone: string; phone_code?: string | null; image?: string | null };
  next_trip?: ApiNextTrip | null;
  stats?: {
    completed_trips: number;
    cities_visited: number;
    reviews_written: number;
    favorites_count?: number;
    open_trip_requests?: number;
  };
  tabs?: { upcoming: number; past: number; cancelled: number };
  /** Tour cards, same shape as the schedule. */
  favorites?: { count?: number; items?: ApiFavoriteTour[] } | null;
}
interface ApiFavoriteTour {
  id: number;
  title: string;
  image?: string | null;
  price?: number | string | null;
}

/* ── GET tours/my/trip-requests ──────────────────────────────────────────────
 * Every status, each item the full `GET tours/trip-requests/{code}` shape:
 * `{ code, status {value,label}, title, city {id,name}, date_from, date_to,
 * dates_flexible, people {adults,children,total}, budget_per_person {min,max},
 * offers_deadline, offers[] }`. An offer is `{ id, status, provider { type,
 * label, name, photo, license_number }, price_per_person, total_price,
 * accommodation (= the duration, e.g. "Full day"), program: ["09:00 title"],
 * included[], excluded[], free_cancellation_days, valid_until "YYYY-MM-DD",
 * can_accept }`. `offers_count` counts pending offers only (0 once one is
 * accepted), so `offers.length` is used instead. */
type Loose = Record<string, unknown>;
interface ApiTripRequestSummary extends Loose {
  code?: string;
  reference?: string;
  status?: { value?: string; label?: string } | string | null;
}
const ACCEPTED_REQUEST = ["accepted", "booked", "confirmed", "completed"];
const ENDED_REQUEST = ["cancelled", "canceled", "closed", "expired", "rejected", "declined"];
const INACTIVE_OFFER = ["declined", "rejected", "expired", "cancelled", "canceled", "withdrawn"];

export type BookingTabKey = "upcoming" | "past" | "cancelled";

export function useProfile() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { user, fetchUser } = useAuth();

  // The account (GET user/me): name, email and phone_code for the card and
  // the "My details" form. Cached in useAuth's state after the first load.
  useAsyncData("profile-me", () => fetchUser(), { default: () => null });

  const activeTab = ref<BookingTabKey>("upcoming");
  function setTab(value: string) {
    if (value === "upcoming" || value === "past" || value === "cancelled") {
      activeTab.value = value;
    }
  }

  const { data: dashboard } = useAsyncData<ApiDashboard | null>(
    "my-dashboard",
    async () => {
      try {
        return (await api<{ data: ApiDashboard }>("tours/my/dashboard")).data ?? null;
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );

  const { data: bookingsRes } = useAsyncData<ApiBookingsResponse | null>(
    "my-bookings",
    async () => {
      try {
        return await api<ApiBookingsResponse>("tours/my/bookings", {
          params: { tab: activeTab.value, per_page: 10 },
        });
      } catch {
        return null;
      }
    },
    { watch: [activeTab, locale] }
  );

  // Every custom request with its offers, in one call (the list carries offers inline).
  const { data: tripRequests, refresh: refreshTripRequests } = useAsyncData<ApiTripRequestSummary[]>(
    "my-trip-requests",
    async () => {
      try {
        const res = await api<{ data?: ApiTripRequestSummary[] }>("tours/my/trip-requests", { params: { per_page: 50 } });
        return Array.isArray(res.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    { watch: [locale], default: () => [] }
  );

  const profile = computed<ProfileData>(() => {
    const ar = locale.value === "ar";

    const sample: ProfileData = {
      user: { name: "", phone: "", badge: ar ? "🔗 حساب رياديات موحّد" : "🔗 Unified Riyadiat account" },
      stats: [],

      nav: [
        {
          key: "bookings",
          icon: "🎫",
          label: ar ? "حجوزاتي" : "My bookings",
          badgeTone: "teal",
          active: true,
        },
        {
          key: "requests",
          icon: "✍️",
          label: ar ? "طلباتي المخصصة" : "Custom requests",
        },
        { key: "trips", icon: "🧭", label: ar ? "رحلاتي المخصصة" : "My custom trips" },
        {
          key: "favorites",
          icon: "❤️",
          label: ar ? "المفضلة" : "Favorites",
        },
        { key: "payments", icon: "🧾", label: ar ? "المدفوعات والفواتير" : "Payments & invoices" },
        { key: "notifications", icon: "🔔", label: ar ? "التنبيهات" : "Notifications" },
        { key: "help", icon: "💬", label: ar ? "المساعدة والدعم" : "Help & support" },
        { key: "details", icon: "👤", label: ar ? "بياناتي" : "My details" },
        // Shows the current language; the pill names the one it switches to.
        {
          key: "language",
          icon: "🌐",
          label: ar ? "اللغة: العربية" : "Language: English",
          badge: ar ? "English" : "العربية",
        },
        {
          key: "logout",
          icon: "🚪",
          label: ar ? "تسجيل الخروج" : "Log out",
          danger: true,
        },
      ],

      nextTrip: null,
      bookingTabs: [],
      bookings: [],

      customRequest: null,
      customRequests: [],

      favorites: [],
      favoritesCount: 0,
    };

    const dash = dashboard.value;
    const bookingsData = bookingsRes.value;

    // --- local formatters (capture `ar`/locale; match the sample's style) ---
    const money = (v: number | string | null | undefined) => {
      const s = (Number(v) || 0).toLocaleString("en-US");
      return ar ? `${s} ر.س` : `SAR ${s}`;
    };
    // Riyadh time, whatever the viewer's timezone (trips and deadlines are in Saudi Arabia).
    const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
      formatDisplayDate(iso, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });
    const when = (iso?: string | null, dateOnly = false) => {
      if (!iso) return "";
      if (Number.isNaN(new Date(iso).getTime())) return iso;
      const date = fmt(iso, { weekday: "long", day: "numeric", month: "long" });
      if (dateOnly) return date;
      return `${date} · ${fmt(iso, { hour: "numeric", minute: "2-digit" })}`;
    };
    const people = (n: number) => plural(t, "count.people", n);
    const tabLabel = (v: BookingTabKey) =>
      (ar
        ? { upcoming: "القادمة", past: "السابقة", cancelled: "الملغاة" }
        : { upcoming: "Upcoming", past: "Past", cancelled: "Cancelled" })[v];

    const mapBooking = (b: ApiBooking): Booking => {
      const code = b.display_status?.value;
      const tone: BookingStatusTone =
        code === "confirmed" ? "confirmed" : code === "pending_payment" ? "pending" : "neutral";
      const actions: Record<string, string> = {
        view_ticket: ar ? "عرض التذكرة" : "View ticket",
        complete_payment: ar ? "أكمل الدفع" : "Complete payment",
        rate: ar ? "قيّم رحلتك" : "Rate your trip",
      };
      return {
        id: b.code,
        title: b.tour?.title ?? "",
        status: b.display_status?.label ?? b.status?.label ?? "",
        statusTone: tone,
        meta: [b.starts_at ? when(b.starts_at) : when(b.trip_date, true), people(b.participants?.total ?? 0)]
          .filter(Boolean)
          .join(" · "),
        price: money(b.total),
        image: b.tour?.image ?? "",
        actionLabel: (b.action && actions[b.action]) || "",
        actionPrimary: b.action === "complete_payment",
        action: b.action ?? null,
        tourId: b.tour?.id,
      };
    };

    const mapNextTrip = (n: ApiNextTrip): NextTrip => {
      const facts: string[] = [];
      if (n.participants?.total) facts.push(`👥 ${people(n.participants.total)}`);
      const mp = n.before_trip?.meeting_point?.name;
      if (mp) facts.push(`📍 ${mp}`);
      const w = n.starts_at ? when(n.starts_at) : when(n.trip_date, true);
      if (w) facts.push(`📅 ${w}`);
      const guide = n.before_trip?.guide?.name;
      return {
        countdown: `⏳ ${plural(t, "profile.next_trip_in", n.days_until ?? 0)}`,
        title: n.tour?.title ?? "",
        facts,
        booking: [
          guide ? (ar ? `المرشدة: ${guide}` : `Guide: ${guide}`) : null,
          ar ? `رقم الحجز ${n.code}` : `Booking no. ${n.code}`,
        ]
          .filter(Boolean)
          .join(" · "),
        image: n.tour?.image ?? "",
        actions: [
          { key: "cancel", label: ar ? "إلغاء أو تغيير" : "Cancel or change" },
          ...(n.before_trip?.guide?.phone
            ? [{ key: "guide", label: ar ? "تواصل مع المرشدة" : "Contact the guide" }]
            : []),
          { key: "calendar", label: ar ? "إضافة للتقويم" : "Add to calendar" },
          { key: "ticket", label: ar ? "عرض التذكرة" : "View ticket", primary: true },
        ],
        code: n.code,
        guidePhone: n.before_trip?.guide?.phone ?? null,
      };
    };

    const str = (...vals: unknown[]) => {
      for (const v of vals) if (v != null && v !== "") return String(v);
      return "";
    };
    const label = (v: unknown) => (v && typeof v === "object" ? str((v as Loose).label, (v as Loose).name, (v as Loose).title) : str(v));

    const statusValue = (v: unknown) =>
      String((v && typeof v === "object" ? (v as Loose).value : v) ?? "").toLowerCase();
    const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Loose) : null);
    const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => label(x)).filter(Boolean) : []);

    /** "09:00 قصر المصمك" or `{ time, title }` → a stop. */
    const stopOf = (v: unknown): CustomOfferStop | null => {
      const o = obj(v);
      if (o) {
        const title = str(o.title, o.name, o.place);
        return title ? { time: str(o.time), title } : null;
      }
      const text = str(v).trim();
      if (!text) return null;
      const m = /^(\d{1,2}:\d{2})\s*[-–—:·]?\s*(.+)$/.exec(text);
      return m ? { time: m[1]!, title: m[2]!.trim() } : { time: "", title: text };
    };

    /**
     * Trip dates. A flexible request is a month ("February 2027 (flexible ±
     * 3 days)"). A request with only a 1st-of-month start and no end predates
     * the date-range picker and is month-only too: never shown as "1 February".
     */
    const datesOf = (r: Loose) => {
      const from = str(r.date_from, r.start_date) || (/^\d{4}-\d{2}$/.test(str(r.month)) ? `${str(r.month)}-01` : "");
      const to = str(r.date_to, r.end_date);
      if (!from || Number.isNaN(new Date(from).getTime())) return from;
      const flexible = r.dates_flexible === true || statusValue(r.date_mode) === "flexible";
      // `month` ("2027-01") is a flexible request's real choice.
      const monthIso = /^\d{4}-\d{2}$/.test(str(r.month)) ? `${str(r.month)}-15T12:00:00+03:00` : from;
      const month = fmt(monthIso, { month: "long", year: "numeric" });
      if (flexible) return `${month} ${ar ? "(مرن ± 3 أيام)" : "(flexible ± 3 days)"}`;
      if (!to && /^\d{4}-\d{2}-01$/.test(from.slice(0, 10))) return month;
      const full = (d: string) => fmt(d, { day: "numeric", month: "long", year: "numeric" });
      if (!to || to.slice(0, 10) === from.slice(0, 10)) return full(from);
      if (from.slice(0, 7) === to.slice(0, 7)) return `${fmt(from, { day: "numeric" })} – ${full(to)}`;
      return `${full(from)} – ${full(to)}`;
    };

    const mapTripRequest = (r: Loose): CustomRequest => {
      const rawOffers = (Array.isArray(r.offers) ? r.offers : []) as Loose[];
      const acceptedId = str(r.accepted_offer_id, obj(r.accepted_offer)?.id);
      const party = obj(r.people) ?? {};
      const adults = Number(party.adults ?? r.adults ?? 0) || 0;
      const children = Number(party.children ?? r.children ?? 0) || 0;
      const peopleCount = Number(party.total ?? 0) || adults + children;

      const offers: CustomOffer[] = rawOffers.map((o) => {
        const provider = (obj(o.provider) ?? obj(o.company) ?? obj(o.guide) ?? {}) as Loose;
        const rating = Number(provider.rating ?? o.rating);
        const id = str(o.id);
        const status = statusValue(o.status);
        const perPerson = (o.price_per_person ?? o.price) as number | string | null;
        const total = (o.total_price ?? o.total ?? (perPerson != null && peopleCount ? Number(perPerson) * peopleCount : null)) as number | string | null;
        const cancelDays = Number(o.free_cancellation_days);
        const validUntil = str(o.valid_until, o.expires_at);
        const providerId = str(provider.id, provider.guide_id);
        return {
          id,
          accepted: status === "accepted" || (!!acceptedId && acceptedId === id),
          inactive: INACTIVE_OFFER.includes(status),
          canAccept: o.can_accept !== false,
          name: str(provider.name, provider.display_name, o.provider_name, o.name),
          providerLabel: str(provider.label),
          photo: str(provider.photo, provider.image),
          licensed: !!str(provider.license_number),
          rating: Number.isFinite(rating) && rating > 0 ? `⭐ ${rating.toFixed(1)}` : "",
          profileTo: providerId && str(provider.type) !== "company" ? `/guides/${providerId}` : "",
          price: perPerson != null && perPerson !== "" ? money(perPerson) : "",
          total: total != null && total !== "" ? money(total) : "",
          // The API names the duration field `accommodation` ("Full day").
          duration: str(o.duration, label(o.duration_label), o.accommodation),
          program: (Array.isArray(o.program) ? o.program : Array.isArray(o.stops) ? o.stops : [])
            .map(stopOf)
            .filter((x): x is CustomOfferStop => !!x),
          included: list(o.included),
          excluded: list(o.excluded),
          cancellation:
            Number.isFinite(cancelDays) && cancelDays > 0
              ? plural(t, "cycle.free_cancellation", cancelDays)
              : "",
          validUntil: validUntil ? when(validUntil, true) : "",
        };
      });

      const status = statusValue(r.status);
      const accepted = ACCEPTED_REQUEST.includes(status) || offers.some((o) => o.accepted);
      const state: CustomRequestState = accepted ? "accepted" : ENDED_REQUEST.includes(status) ? "ended" : "open";
      // `offers_count` is live offers only; `all_offers_count` counts every one.
      const pendingOffers = offers.filter((o) => !o.accepted && !o.inactive).length;
      const offersCount = Number(r.all_offers_count ?? 0) || offers.length || Number(r.offers_count ?? 0) || 0;
      const rawBooking = obj(r.booking);
      const booking = rawBooking && str(rawBooking.code)
        ? { code: str(rawBooking.code), status: statusValue(rawBooking.status), label: label(rawBooking.status) }
        : null;

      const city = label(r.city) || label(r.destination);
      const days = str(r.duration_label, label(r.duration));
      const budget = obj(r.budget_per_person) ?? obj(r.budget) ?? {};
      const budgetMin = (budget.min ?? r.budget_min ?? r.budget_from) as number | string | null;
      const budgetMax = (budget.max ?? r.budget_max ?? r.budget_to) as number | string | null;
      const perPersonBudget = !!obj(r.budget_per_person);
      const deadline = str(r.offers_deadline, r.receiving_until);
      const meta = [
        budgetMin || budgetMax
          ? ar
            ? `الميزانية${perPersonBudget ? " للشخص" : ""} ${money(budgetMin)} – ${money(budgetMax)}`
            : `Budget${perPersonBudget ? " per person" : ""} ${money(budgetMin)} – ${money(budgetMax)}`
          : "",
        peopleCount ? people(peopleCount) : "",
        state === "open" && deadline ? (ar ? `استقبال العروض حتى ${when(deadline)}` : `Offers until ${when(deadline)}`) : "",
      ].filter(Boolean).join(" · ");
      const title = str(r.title, city ? (ar ? `طلب: رحلة إلى ${city}${days ? ` — ${days}` : ""}` : `Request: trip to ${city}${days ? ` — ${days}` : ""}`) : "", ar ? "طلب رحلة مخصصة" : "Custom trip request");

      const statusLabel = obj(r.status) ? str((r.status as Loose).label) : "";
      const countdown =
        state === "accepted"
          ? ar ? "✅ تم القبول" : "✅ Accepted"
          : state === "ended"
            ? statusLabel || (ar ? "منتهي" : "Ended")
            : pendingOffers
              ? ar ? `🎉 ${pendingOffers} ${pendingOffers === 1 ? "عرض وصل" : "عروض وصلت"}` : `🎉 ${pendingOffers} ${pendingOffers === 1 ? "offer" : "offers"} arrived`
              : ar ? "⏳ بانتظار العروض" : "⏳ Waiting for offers";

      const partyText = adults
        ? ar
          ? `${adults} ${adults === 1 ? "بالغ" : "بالغين"}${children ? ` · ${children} ${children === 1 ? "طفل" : "أطفال"}` : ""}`
          : `${adults} ${adults === 1 ? "adult" : "adults"}${children ? ` · ${children} ${children === 1 ? "child" : "children"}` : ""}`
        : "";

      return {
        code: str(r.code, r.reference),
        reference: str(r.reference, r.code),
        state,
        countdown,
        title,
        meta,
        dates: datesOf(r),
        party: partyText,
        people: peopleCount,
        childrenIncluded: children > 0,
        offers,
        offersCount,
        closed: state !== "open",
        booking,
      };
    };

    const customRequests = (tripRequests.value ?? []).map((r) => mapTripRequest(r as Loose));

    const counts = dash?.tabs;
    const s = dash?.stats;
    const authUser = user.value;

    return {
      ...sample,
      user: {
        name: authUser?.name ?? dash?.user?.name ?? "",
        phone: formatPhone(authUser?.phone_code ?? dash?.user?.phone_code, authUser?.phone ?? dash?.user?.phone),
        // Only for accounts really linked to Riadiat (never for e.g. an
        // email-only visitor). `user/me` doesn't say so yet: hidden until it does.
        badge: authUser?.riadiat_linked === true ? sample.user.badge : "",
      },
      // "Open custom request" has no server backing, so only the three live stats.
      stats: s
        ? [
            { value: String(s.completed_trips ?? 0), label: ar ? "رحلات مكتملة" : "Completed trips" },
            { value: String(s.cities_visited ?? 0), label: ar ? "مدن زرتها" : "Cities visited" },
            { value: String(s.reviews_written ?? 0), label: ar ? "تقييمات كتبتها" : "Reviews written" },
          ]
        : [],
      // My-bookings nav badge = live upcoming count.
      nav: sample.nav.map((item, i) =>
        i === 0 && counts?.upcoming ? { ...item, badge: String(counts.upcoming) } : item
      ),
      bookingTabs: (["upcoming", "past", "cancelled"] as const).map((v) => ({
        value: v,
        label: counts ? `${tabLabel(v)} (${counts[v] ?? 0})` : tabLabel(v),
        active: activeTab.value === v,
      })),
      nextTrip: dash?.next_trip ? mapNextTrip(dash.next_trip) : null,
      bookings: (bookingsData?.data ?? []).map(mapBooking),
      customRequest:
        customRequests.find((r) => r.state === "open") ?? customRequests.find((r) => r.state === "accepted") ?? null,
      customRequests,
      favorites: (dash?.favorites?.items ?? []).slice(0, 3).map((f) => ({
        id: f.id,
        title: f.title,
        price: f.price != null && f.price !== "" ? (ar ? `من ${money(f.price)}` : `From ${money(f.price)}`) : "",
        image: f.image ?? "",
      })),
      favoritesCount: Number(dash?.favorites?.count ?? s?.favorites_count ?? dash?.favorites?.items?.length ?? 0) || 0,
    };
  });

  /**
   * POST tours/trip-requests/{code}/offers/{offer}/accept 🔒 — accepts the
   * offer, declines the others and creates a custom trip (`CB-…`, awaiting
   * the deposit; see useCustomBookings). No payment here: the team arranges the
   * deposit. The request flips to accepted locally at once (badge, tab, offer
   * card), from the response when it carries the request, then the list is
   * refetched; it includes accepted requests. Throws on failure.
   */
  async function acceptOffer(code: string, offerId: string) {
    const res = await api<{ data?: Loose }>(
      `tours/trip-requests/${encodeURIComponent(code)}/offers/${encodeURIComponent(offerId)}/accept`,
      { method: "POST" }
    );
    const returned = res?.data && typeof res.data === "object" && Array.isArray(res.data.offers) ? res.data : null;
    tripRequests.value = (tripRequests.value ?? []).map((r) => {
      if (String(r.code ?? r.reference ?? "") !== code) return r;
      if (returned) return { ...r, ...returned };
      const offers = (Array.isArray(r.offers) ? (r.offers as Loose[]) : []).map((o) =>
        String(o.id) === offerId
          ? { ...o, status: { value: "accepted", label: "" }, can_accept: false }
          : { ...o, can_accept: false }
      );
      return { ...r, status: { value: "accepted", label: "" }, offers };
    });
    refreshTripRequests().catch(() => {});
    // The accept created a custom trip (awaiting the deposit).
    clearCustomBookings();
  }

  return { profile, activeTab, setTab, acceptOffer };
}
