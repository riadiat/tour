/**
 * Sample data powering the account dashboard (`/profile`).
 *
 * Mirrors `useTourDetail`: there is no live account endpoint yet, so the
 * localized demo content lives here (locale picked with `locale.value`, the
 * project convention). The returned shape is API-ready, so swapping in a
 * `useAsyncData` fetch later is a drop-in change. Reusable UI chrome (section
 * titles, generic buttons) lives in i18n under `profile.*`; only this member's
 * demo content lives here.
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
 * need a bearer token — an anonymous 401 is caught and falls back to sample.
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
      user: {
        name: ar ? "سارة العتيبي" : "Sara Al-Otaibi",
        phone: "055 ••• 4821",
        badge: ar ? "🔗 حساب رياديات موحّد" : "🔗 Unified Riyadiat account",
      },

      stats: [
        { value: "6", label: ar ? "رحلات مكتملة" : "Completed trips" },
        { value: "3", label: ar ? "مدن زرتها" : "Cities visited" },
        { value: "5", label: ar ? "تقييمات كتبتها" : "Reviews written" },
        { value: "1", label: ar ? "طلب مخصص مفتوح" : "Open custom request" },
      ],

      nav: [
        {
          icon: "🎫",
          label: ar ? "حجوزاتي" : "My bookings",
          badge: "2",
          badgeTone: "teal",
          active: true,
        },
        {
          icon: "✍️",
          label: ar ? "طلباتي المخصصة" : "Custom requests",
          badge: ar ? "3 عروض" : "3 offers",
          badgeTone: "orange",
        },
        {
          icon: "❤️",
          label: ar ? "المفضلة" : "Favorites",
          badge: "8",
          badgeTone: "orange",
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

      nextTrip: {
        countdown: ar
          ? "⏳ رحلتك الجاية بعد 16 يوم"
          : "⏳ Your next trip is in 16 days",
        title: ar
          ? "جولة الدرعية التاريخية مع رواد ورائدات الطريف"
          : "Historic Diriyah tour with the pioneers of At-Turaif",
        facts: ar
          ? ["👥 2 بالغين + 1 طفل", "📍 بوابة حي الطريف", "📅 السبت 12 ديسمبر · 9:00 ص"]
          : [
              "👥 2 adults + 1 child",
              "📍 At-Turaif gate",
              "📅 Sat 12 Dec · 9:00 AM",
            ],
        booking: ar
          ? "المرشدة: رهف محمد · رقم الحجز 8F3K"
          : "Guide: Rahaf Mohammed · Booking no. 8F3K",
        image: "/hero/diriyah.png",
        actions: [
          { label: ar ? "إلغاء أو تغيير" : "Cancel or change" },
          { label: ar ? "تواصل مع المرشدة" : "Contact the guide" },
          { label: ar ? "إضافة للتقويم" : "Add to calendar" },
          { label: ar ? "عرض التذكرة" : "View ticket", primary: true },
        ],
      },

      bookingTabs: [
        { label: ar ? "القادمة (2)" : "Upcoming (2)", active: true },
        { label: ar ? "السابقة (6)" : "Past (6)" },
        { label: ar ? "الملغاة (1)" : "Cancelled (1)" },
      ],

      bookings: [
        {
          id: "8F3K",
          title: ar ? "جولة الدرعية التاريخية" : "Historic Diriyah tour",
          status: ar ? "مؤكد" : "Confirmed",
          statusTone: "confirmed",
          meta: ar
            ? "السبت 12 ديسمبر · 9:00 ص · 3 أشخاص"
            : "Sat 12 Dec · 9:00 AM · 3 people",
          price: ar ? "2,125 ر.س" : "SAR 2,125",
          image: "/hero/diriyah.png",
          actionLabel: ar ? "عرض التذكرة" : "View ticket",
        },
        {
          id: "9A2L",
          title: ar ? "رحلة العُلا — يومين" : "AlUla trip — 2 days",
          status: ar ? "بانتظار الدفع الثاني" : "Second payment due",
          statusTone: "pending",
          meta: ar
            ? "الخميس 8 يناير – الجمعة 9 يناير · شخصين"
            : "Thu 8 Jan – Fri 9 Jan · 2 people",
          price: ar ? "3,400 ر.س" : "SAR 3,400",
          image: "/hero/alula.png",
          actionLabel: ar ? "أكمل الدفع" : "Complete payment",
          actionPrimary: true,
        },
        {
          id: "7C1D",
          title: ar ? "جدة التاريخية — البلد" : "Historic Jeddah — Al-Balad",
          status: ar ? "مكتملة" : "Completed",
          statusTone: "neutral",
          meta: ar ? "الجمعة 14 نوفمبر · شخص واحد" : "Fri 14 Nov · 1 person",
          price: ar ? "350 ر.س" : "SAR 350",
          image: "/hero/jeddah.png",
          actionLabel: ar ? "قيّم رحلتك" : "Rate your trip",
        },
      ],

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
        // The hero's buttons aren't functional yet, so reuse the sample labels.
        actions: sample.nextTrip?.actions ?? [],
      };
    };

    const result: ProfileData = { ...sample };

    if (dash) {
      result.user = {
        name: dash.user?.name ?? sample.user.name,
        phone: dash.user?.phone ?? sample.user.phone,
        badge: sample.user.badge,
      };
      result.stats = [
        { value: String(dash.stats?.completed_trips ?? 0), label: sample.stats[0]?.label ?? "" },
        { value: String(dash.stats?.cities_visited ?? 0), label: sample.stats[1]?.label ?? "" },
        { value: String(dash.stats?.reviews_written ?? 0), label: sample.stats[2]?.label ?? "" },
        // 4th card ("open custom request") has no server backing — keep sample.
        ...(sample.stats[3] ? [sample.stats[3]] : []),
      ];
      const counts = dash.tabs ?? { upcoming: 0, past: 0, cancelled: 0 };
      result.bookingTabs = (["upcoming", "past", "cancelled"] as const).map((v) => ({
        value: v,
        label: `${tabLabel(v)} (${counts[v] ?? 0})`,
        active: activeTab.value === v,
      }));
      result.nextTrip = dash.next_trip ? mapNextTrip(dash.next_trip) : null;
    }

    if (bookingsData) {
      result.bookings = bookingsData.data.map(mapBooking);
    }

    return result;
  });

  return { profile, activeTab, setTab };
}
