/**
 * Data for the account dashboard (`/profile`).
 *
 * Live (from the collection): the greeting, stats, next-trip hero and booking
 * tab counts (GET tours/my/dashboard) and the bookings list (GET
 * tours/my/bookings?tab=). Nothing there falls back to sample content — an
 * empty or failed response renders empty.
 *
 * Favorites come from the dashboard (`favorites { count, items }`) and the
 * custom-request card from `GET tours/my/trip-requests` (+ the open request's
 * offers from `GET tours/trip-requests/{code}`). No demo content is shown to
 * real users: empty data renders the sections' empty states.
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
   * What the item opens: a section (`bookings` = the dashboard, `requests`,
   * `favorites`, `payments`, `notifications`, `details`) or an action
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

export interface CustomOffer {
  /** Offer id for `POST tours/trip-requests/{code}/offers/{id}/accept`. */
  id: string;
  /** This offer was accepted (by status, or as the request's accepted offer). */
  accepted: boolean;
  name: string;
  /** "⭐ 4.8", or "" when the provider has no rating. */
  rating: string;
  price: string;
}

export interface CustomRequest {
  code: string;
  /** Status pill, e.g. "🎉 3 offers arrived" / "Waiting for offers". */
  countdown: string;
  title: string;
  meta: string;
  offers: CustomOffer[];
  offersCount: number;
  /** An offer is accepted (the others were declined): no more accept buttons. */
  closed: boolean;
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
  /** The latest open custom request, or `null` (→ empty state). */
  customRequest: CustomRequest | null;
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

/* ── GET tours/my/trip-requests + tours/trip-requests/{code} ────────────────
 * Not exercised against live data yet (no account with requests to test
 * with), so every field is read defensively with fallbacks. */
type Loose = Record<string, unknown>;
interface ApiTripRequestSummary extends Loose {
  code?: string;
  reference?: string;
  status?: { value?: string; label?: string } | string | null;
}
const CLOSED_REQUEST = ["cancelled", "canceled", "closed", "expired", "accepted", "completed", "rejected"];

export type BookingTabKey = "upcoming" | "past" | "cancelled";

export function useProfile() {
  const api = useApi();
  const { locale } = useI18n();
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

  // Latest open custom request + its offers. Two calls only when one is open.
  const { data: tripRequest } = useAsyncData<{ summary: ApiTripRequestSummary; detail: Loose | null } | null>(
    "my-trip-request",
    async () => {
      try {
        const res = await api<{ data?: ApiTripRequestSummary[] }>("tours/my/trip-requests", { params: { per_page: 10 } });
        const statusOf = (r: ApiTripRequestSummary) =>
          String((typeof r.status === "object" ? r.status?.value : r.status) ?? "").toLowerCase();
        const open = (res.data ?? []).find((r) => !CLOSED_REQUEST.includes(statusOf(r)));
        if (!open) return null;
        const code = String(open.code ?? open.reference ?? "");
        let detail: Loose | null = null;
        if (code) {
          try {
            detail = (await api<{ data?: Loose }>(`tours/trip-requests/${encodeURIComponent(code)}`)).data ?? null;
          } catch {
            detail = null;
          }
        }
        return { summary: open, detail };
      } catch {
        return null;
      }
    },
    { watch: [locale] }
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
        {
          key: "favorites",
          icon: "❤️",
          label: ar ? "المفضلة" : "Favorites",
        },
        { key: "payments", icon: "🧾", label: ar ? "المدفوعات والفواتير" : "Payments & invoices" },
        { key: "notifications", icon: "🔔", label: ar ? "التنبيهات" : "Notifications" },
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
    const when = (iso?: string | null, dateOnly = false) => {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      const loc = locale.value === "en" ? "en-US" : "ar-SA";
      const date = new Intl.DateTimeFormat(loc, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(d);
      if (dateOnly) return date;
      const time = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit" }).format(d);
      return `${date} · ${time}`;
    };
    const people = (n: number) =>
      ar ? `${n} أشخاص` : `${n} ${n === 1 ? "person" : "people"}`;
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
        countdown: ar
          ? `⏳ رحلتك الجاية بعد ${n.days_until ?? 0} يوم`
          : `⏳ Your next trip is in ${n.days_until ?? 0} days`,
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

    const mapTripRequest = (summary: ApiTripRequestSummary, detail: Loose | null): CustomRequest => {
      const r: Loose = { ...summary, ...(detail ?? {}) };
      const rawOffers = (Array.isArray(r.offers) ? r.offers : []) as Loose[];
      const statusValue = (v: unknown) =>
        String((v && typeof v === "object" ? (v as Loose).value : v) ?? "").toLowerCase();
      const acceptedId = str(r.accepted_offer_id, (r.accepted_offer as Loose | undefined)?.id);
      const offers: CustomOffer[] = rawOffers.map((o) => {
        const provider = (o.provider ?? o.company ?? o.guide ?? {}) as Loose;
        const rating = Number(provider.rating ?? o.rating);
        const id = str(o.id);
        return {
          id,
          accepted: statusValue(o.status) === "accepted" || (!!acceptedId && acceptedId === id),
          name: str(provider.name, provider.display_name, o.provider_name, o.name),
          rating: Number.isFinite(rating) && rating > 0 ? `⭐ ${rating.toFixed(1)}` : "",
          price: money((o.price ?? o.total ?? o.price_per_person) as number | string | null),
        };
      });
      const offersCount = Number(r.offers_count ?? offers.length) || 0;
      const city = label(r.city) || label(r.destination);
      const days = str(r.duration_label, label(r.duration));
      const budgetMin = (r.budget_min ?? r.budget_from) as number | string | null;
      const budgetMax = (r.budget_max ?? r.budget_to) as number | string | null;
      const people = Number(r.adults ?? 0) + Number(r.children ?? 0);
      const meta = [
        budgetMin || budgetMax ? (ar ? `الميزانية ${money(budgetMin)} – ${money(budgetMax)}` : `Budget ${money(budgetMin)} – ${money(budgetMax)}`) : "",
        people ? (ar ? `${people} أشخاص` : `${people} ${people === 1 ? "person" : "people"}`) : "",
        r.offers_deadline ? (ar ? `آخر موعد للعروض ${when(String(r.offers_deadline), true)}` : `Offers until ${when(String(r.offers_deadline), true)}`) : "",
      ].filter(Boolean).join(" · ");
      const title = str(r.title, city ? (ar ? `طلب: رحلة إلى ${city}${days ? ` — ${days}` : ""}` : `Request: trip to ${city}${days ? ` — ${days}` : ""}`) : "", ar ? "طلب رحلة مخصصة" : "Custom trip request");
      return {
        code: str(r.code, r.reference),
        countdown: offersCount
          ? (ar ? `🎉 ${offersCount} ${offersCount === 1 ? "عرض وصل" : "عروض وصلت"}` : `🎉 ${offersCount} ${offersCount === 1 ? "offer" : "offers"} arrived`)
          : (ar ? "⏳ بانتظار العروض" : "⏳ Waiting for offers"),
        title,
        meta,
        offers,
        offersCount,
        closed: statusValue(r.status) === "accepted" || offers.some((o) => o.accepted),
      };
    };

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
      customRequest: tripRequest.value ? mapTripRequest(tripRequest.value.summary, tripRequest.value.detail) : null,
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
   * offer and declines the others. No payment here: the team arranges the
   * deposit. The response is the updated request, which replaces the card's
   * detail so it shows the accepted offer (a refetch would drop it, since the
   * list hides accepted requests). Throws on failure.
   */
  async function acceptOffer(code: string, offerId: string) {
    const res = await api<{ data?: Loose }>(
      `tours/trip-requests/${encodeURIComponent(code)}/offers/${encodeURIComponent(offerId)}/accept`,
      { method: "POST" }
    );
    const current = tripRequest.value;
    if (current) {
      const detail = { ...(current.detail ?? {}), ...(res.data ?? {}) } as Loose;
      // Make sure the card reads as accepted even if the payload omits it.
      if (!detail.accepted_offer_id && !detail.accepted_offer) detail.accepted_offer_id = offerId;
      tripRequest.value = { summary: current.summary, detail };
    }
  }

  return { profile, activeTab, setTab, acceptOffer };
}
