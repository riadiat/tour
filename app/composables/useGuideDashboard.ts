/**
 * Sample data powering the tour-guide dashboard (`/guide`).
 *
 * Mirrors `useProfile`: there is no live guide endpoint yet, so the localized
 * demo content lives here (locale picked with `locale.value`, the project
 * convention). The returned shape is API-ready, so swapping in a `useAsyncData`
 * fetch later is a drop-in change. Reusable chrome (section titles, topbar
 * labels, generic buttons) lives in i18n under `guide.*`; only this guide's
 * demo content lives here.
 */
import {
  mdiViewGridOutline,
  mdiClipboardTextOutline,
  mdiAccountGroupOutline,
  mdiMapMarkerOutline,
  mdiCalendarCheckOutline,
  mdiCashMultiple,
  mdiStarOutline,
  mdiCommentTextOutline,
  mdiCogOutline,
  mdiHelpCircleOutline,
} from "@mdi/js";

export interface GuideUser {
  name: string;
  /** "Certified guide · Riyadh & AlUla · license valid until…" subtitle. */
  subtitle: string;
  /** The green "available to book this week" status pill. */
  availability: string;
}

export type GuideStatTone = "earn" | "default" | "info" | "accent";

export interface GuideStat {
  value: string;
  label: string;
  tone: GuideStatTone;
}

export interface GuideNavItem {
  /** MDI path constant from `@mdi/js`. */
  icon: string;
  label: string;
  /** Trailing count pill (orange disc in the design). */
  badge?: string;
  active?: boolean;
  /** Pushed below a divider (e.g. "Help"). */
  spaced?: boolean;
}

export type GuideWorkModeTone = "featured" | "plain";

export interface GuideWorkModeAction {
  label: string;
  /** Outline button vs. plain text link. */
  primary?: boolean;
}

export interface GuideWorkMode {
  title: string;
  description: string;
  /** Bottom status pill (e.g. "3 new"). */
  badge: string;
  tone: GuideWorkModeTone;
  /** Only the featured card renders CTAs. */
  actions?: GuideWorkModeAction[];
}

export interface GuideUpcomingTour {
  title: string;
  meta: string;
  date: string;
}

export interface GuideAssignment {
  id: string;
  title: string;
  group: string;
  meta: string;
}

export interface GuideDashboardData {
  user: GuideUser;
  stats: GuideStat[];
  nav: GuideNavItem[];
  workModes: GuideWorkMode[];
  upcoming: GuideUpcomingTour[];
  assignments: GuideAssignment[];
}

export function useGuideDashboard() {
  const { locale } = useI18n();

  const dashboard = computed<GuideDashboardData>(() => {
    const ar = locale.value === "ar";

    return {
      user: {
        name: ar ? "ريم" : "Reem",
        subtitle: ar
          ? "مرشدة معتمدة · الرياض والعلا · ترخيص ساري حتى 15 يناير 2027"
          : "Certified guide · Riyadh & AlUla · license valid until 15 Jan 2027",
        availability: ar ? "متاح للحجز هذا الأسبوع" : "Available to book this week",
      },

      stats: [
        {
          value: ar ? "7,800 ر.س" : "SAR 7,800",
          label: ar ? "أرباح الشهر" : "This month's earnings",
          tone: "earn",
        },
        {
          value: "5",
          label: ar ? "جولات هذا الشهر" : "Tours this month",
          tone: "default",
        },
        {
          value: "2",
          label: ar ? "طلبات عملاء تطابقك" : "Client requests matching you",
          tone: "info",
        },
        {
          value: "3",
          label: ar ? "طلبات تكليف جديدة" : "New assignment requests",
          tone: "accent",
        },
      ],

      nav: [
        { icon: mdiViewGridOutline, label: ar ? "الرئيسية" : "Home", active: true },
        {
          icon: mdiClipboardTextOutline,
          label: ar ? "طلبات التكليف" : "Assignment requests",
          badge: "3",
        },
        { icon: mdiAccountGroupOutline, label: ar ? "طلبات العملاء" : "Client requests" },
        { icon: mdiMapMarkerOutline, label: ar ? "جولاتي" : "My tours" },
        {
          icon: mdiCalendarCheckOutline,
          label: ar ? "التقويم والتوفر" : "Calendar & availability",
        },
        { icon: mdiCashMultiple, label: ar ? "الأرباح" : "Earnings" },
        { icon: mdiStarOutline, label: ar ? "ملفي والترخيص" : "Profile & license" },
        { icon: mdiCommentTextOutline, label: ar ? "التقييمات" : "Reviews" },
        { icon: mdiCogOutline, label: ar ? "الإعدادات" : "Settings" },
        {
          icon: mdiHelpCircleOutline,
          label: ar ? "المساعدة" : "Help",
          spaced: true,
        },
      ],

      workModes: [
        {
          title: ar ? "تجاربك" : "Your experiences",
          description: ar
            ? "أمسيات وزيارات ودورات تقدّمها بنفسك."
            : "Evenings, visits and courses you host yourself.",
          badge: ar ? "أضف تجربة" : "Add experience",
          tone: "featured",
          actions: [
            { label: ar ? "اقترح معلم أو علم" : "Suggest a landmark", primary: true },
            { label: ar ? "أضف تجربة" : "Add experience" },
          ],
        },
        {
          title: ar ? "تكليف من شركة" : "Company assignment",
          description: ar
            ? "شركة سياحية تطلبك لجولة جاهزة. تقبل أو تعتذر."
            : "A tour company requests you for a ready tour. Accept or decline.",
          badge: ar ? "3 جديدة" : "3 new",
          tone: "plain",
        },
        {
          title: ar ? "طلبات العملاء" : "Client requests",
          description: ar
            ? "عملاء يطلبون رحلة. ترسل لهم عرض مباشرة."
            : "Clients request a trip. Send them an offer directly.",
          badge: ar ? "2 تطابقك" : "2 match you",
          tone: "plain",
        },
        {
          title: ar ? "جولاتك الخاصة" : "Your own tours",
          description: ar
            ? "تنشر جولتك بمواعيدك وسعرك."
            : "Publish your tour with your own dates and price.",
          badge: ar ? "4 منشورة" : "4 published",
          tone: "plain",
        },
        {
          title: ar ? "إرشاد خاص" : "Private guiding",
          description: ar
            ? "العميل يحجزك بالساعة أو اليوم."
            : "Clients book you by the hour or the day.",
          badge: ar ? "1 حجز" : "1 booking",
          tone: "plain",
        },
      ],

      upcoming: [
        {
          title: ar ? "جولة الرياض التاريخية" : "Historic Riyadh tour",
          meta: ar ? "جولتك الخاصة · 9 مسافرين" : "Your own tour · 9 travellers",
          date: ar ? "12 ديسمبر" : "12 Dec",
        },
        {
          title: ar ? "جولة سدير التراثية" : "Heritage Sudair tour",
          meta: ar ? "تكليف · شركة واحة نجد" : "Assignment · Najd Oasis Co.",
          date: ar ? "14 يناير" : "14 Jan",
        },
        {
          title: ar ? "العلا · مجموعة سارة" : "AlUla · Sara's group",
          meta: ar ? "تكليف · شركة واحة العلا" : "Assignment · AlUla Oasis Co.",
          date: ar ? "12 فبراير" : "12 Feb",
        },
      ],

      assignments: [
        {
          id: "a1",
          title: ar ? "جولة الدرعية — مجموعة 18 شخص" : "Diriyah tour — group of 18",
          group: ar ? "شركة واحة نجد" : "Najd Oasis Co.",
          meta: ar
            ? "20 ديسمبر · 6 ساعات · 900 ر.س"
            : "20 Dec · 6 hours · SAR 900",
        },
        {
          id: "a2",
          title: ar ? "حافة العالم — وفد شركة" : "Edge of the World — company delegation",
          group: ar ? "رحلات الصحراء الذهبية" : "Golden Desert Trips",
          meta: ar
            ? "9 يناير · يوم كامل · 1,400 ر.س"
            : "9 Jan · full day · SAR 1,400",
        },
        {
          id: "a3",
          title: ar ? "الرياض التاريخية — زوار من الخليج" : "Historic Riyadh — Gulf visitors",
          group: ar ? "شركة نماء للسياحة" : "Namaa Tourism Co.",
          meta: ar
            ? "2 فبراير · 4 ساعات · 650 ر.س"
            : "2 Feb · 4 hours · SAR 650",
        },
      ],
    };
  });

  return { dashboard };
}
