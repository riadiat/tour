/**
 * Data for the account dashboard (`/profile`).
 *
 * Live (from the collection): the greeting, stats, next-trip hero and booking
 * tab counts (GET tours/my/dashboard) and the bookings list (GET
 * tours/my/bookings?tab=). Nothing there falls back to sample content — an
 * empty or failed response renders empty.
 *
 * Custom requests, favorites and notification preferences have no endpoint yet
 * (the collection says so explicitly), so those sections still use the
 * localized demo content below. Reusable UI chrome lives in i18n under
 * `profile.*`.
 */

export interface ProfileUser {
  name: string;
  phone: string;
  /** "Unified Riyadiat account" pill under the name. */
  badge: string;
}

export interface ProfileStat {
  value: string;
  label: string;
}

export interface ProfileNavItem {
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
  name: string;
  rating: string;
  price: string;
}

export interface CustomRequest {
  countdown: string;
  title: string;
  meta: string;
  offers: CustomOffer[];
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
  customRequest: CustomRequest;
  notifications: NotificationPref[];
  favorites: Favorite[];
  favoritesCount: number;
}

/* ── GET tours/my/dashboard + tours/my/bookings response shapes ─────────────
 * The dashboard header, stats, next-trip hero and tab counts come from
 * /dashboard; the paginated list comes from /bookings?tab=. The design's
 * custom-requests / favorites / notifications sections have no server backing
 * yet (per the collection), so those keep the localized sample. Both endpoints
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
  user?: { name: string; phone: string; image?: string | null };
  next_trip?: ApiNextTrip | null;
  stats?: { completed_trips: number; cities_visited: number; reviews_written: number };
  tabs?: { upcoming: number; past: number; cancelled: number };
}

export type BookingTabKey = "upcoming" | "past" | "cancelled";

export function useProfile() {
  const api = useApi();
  const { locale } = useI18n();
  const { user } = useAuth();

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

  const profile = computed<ProfileData>(() => {
    const ar = locale.value === "ar";

    const sample: ProfileData = {
      user: { name: "", phone: "", badge: ar ? "🔗 حساب رياديات موحّد" : "🔗 Unified Riyadiat account" },
      stats: [],

      nav: [
        {
          icon: "🎫",
          label: ar ? "حجوزاتي" : "My bookings",
          badgeTone: "teal",
          active: true,
        },
        {
          icon: "✍️",
          label: ar ? "طلباتي المخصصة" : "Custom requests",
        },
        {
          icon: "❤️",
          label: ar ? "المفضلة" : "Favorites",
        },
        { icon: "🧾", label: ar ? "المدفوعات والفواتير" : "Payments & invoices" },
        { icon: "🔔", label: ar ? "التنبيهات" : "Notifications" },
        { icon: "👤", label: ar ? "بياناتي" : "My details" },
        { icon: "🌐", label: ar ? "اللغة: العربية" : "Language: Arabic" },
        {
          icon: "🚪",
          label: ar ? "تسجيل الخروج" : "Log out",
          danger: true,
        },
      ],

      nextTrip: null,
      bookingTabs: [],
      bookings: [],

      customRequest: {
        countdown: ar ? "🎉 3 عروض وصلت" : "🎉 3 offers arrived",
        title: ar
          ? "طلب: رحلة عائلية للعُلا — 3 أيام"
          : "Request: family trip to AlUla — 3 days",
        meta: ar
          ? "الميزانية 3,000 – 4,000 ر.س · 4 أشخاص · العروض تنتهي بعد يومين"
          : "Budget SAR 3,000 – 4,000 · 4 people · Offers end in 2 days",
        offers: [
          {
            name: ar ? "شركة رحلات (مثال)" : "Travel company (sample)",
            rating: "⭐ 4.8",
            price: ar ? "3,400 ر.س" : "SAR 3,400",
          },
          {
            name: ar ? "مرشدة مستقلة (مثال)" : "Independent guide (sample)",
            rating: "⭐ 4.9",
            price: ar ? "3,150 ر.س" : "SAR 3,150",
          },
          {
            name: ar ? "شركة رحلات (مثال)" : "Travel company (sample)",
            rating: "⭐ 4.6",
            price: ar ? "3,900 ر.س" : "SAR 3,900",
          },
        ],
      },

      notifications: [
        {
          id: "booking",
          title: ar ? "رسائل الحجز والدفع 🔒" : "Booking & payment messages 🔒",
          meta: ar ? "واتساب + إيميل" : "WhatsApp + email",
          enabled: true,
          locked: true,
        },
        {
          id: "reminder",
          title: ar ? "تذكير قبل الرحلة" : "Pre-trip reminder",
          meta: ar ? "واتساب + إشعار" : "WhatsApp + push",
          enabled: true,
        },
        {
          id: "offers",
          title: ar ? "عروض الطلبات المخصصة" : "Custom-request offers",
          meta: ar ? "إشعار + إيميل" : "Push + email",
          enabled: true,
        },
        {
          id: "new-tours",
          title: ar ? "جولات جديدة في مدنك المفضلة" : "New tours in your cities",
          meta: ar ? "إيميل أسبوعي" : "Weekly email",
          enabled: false,
        },
      ],

      favorites: [
        {
          title: ar ? "جبل السودة" : "Jabal Soudah",
          price: ar ? "من 450 ر.س" : "From SAR 450",
          image: "/hero/abha.png",
        },
        {
          title: ar ? "الحِجر" : "Hegra",
          price: ar ? "من 650 ر.س" : "From SAR 650",
          image: "/hero/hegra.png",
        },
        {
          title: ar ? "الرياض ليلاً" : "Riyadh at night",
          price: ar ? "من 280 ر.س" : "From SAR 280",
          image: "/hero/riyadh.png",
        },
      ],
      favoritesCount: 8,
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

    const counts = dash?.tabs;
    const s = dash?.stats;
    const authUser = user.value;

    return {
      ...sample,
      user: {
        name: dash?.user?.name ?? authUser?.name ?? "",
        phone: dash?.user?.phone ?? "",
        badge: sample.user.badge,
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
    };
  });

  return { profile, activeTab, setTab };
}
