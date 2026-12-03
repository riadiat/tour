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
  nextTrip: NextTrip;
  bookingTabs: BookingTab[];
  bookings: Booking[];
  customRequest: CustomRequest;
  notifications: NotificationPref[];
  favorites: Favorite[];
  favoritesCount: number;
}

export function useProfile() {
  const { locale } = useI18n();

  const profile = computed<ProfileData>(() => {
    const ar = locale.value === "ar";

    return {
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
  });

  return { profile };
}
