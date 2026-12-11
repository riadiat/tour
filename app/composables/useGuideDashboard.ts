/**
 * Tour-guide dashboard (`/guide`) — the signed-in guide's own data only.
 *
 * Source: `GET tours/guide/dashboard` 🔒 (approved guides; anyone else 403).
 * Shape per the backend reply (`tours-website-frontend.md` §6.1):
 *   { name, is_female, is_available,
 *     next_tour { id, title, start, end, meeting_point, travelers, is_live } | null,
 *     month_earnings,            // gross, before the platform's share
 *     client_requests,           // badge count
 *     new_assignments,           // badge count
 *     week[] { tour_id, title, subtitle, date },
 *     offers_sent, offers_accepted, win_rate (% of decided offers | null),
 *     active_custom_bookings }   (offer cycle, 2026-12-10 §3.3)
 * Guide-mode endpoints answer a bare `{ data }` (no success/code envelope,
 * BACKEND_REQUESTS.md #10); both are accepted.
 *
 * The assignments list has its own composable (useGuideAssignments).
 *
 * Not available yet (shown as "coming soon", never as sample values):
 *   - licence renewal, settings
 *     (no endpoint — backend reply §6).
 * The licence line under the greeting needs `GET tours/guide/account`, whose
 * shape isn't documented either, so it shows the next tour instead.
 */
import {
  mdiViewGridOutline,
  mdiClipboardTextOutline,
  mdiAccountGroupOutline,
  mdiMapMarkerOutline,
  mdiCalendarCheckOutline,
  mdiCashMultiple,
  mdiMessageStarOutline,
  mdiStarOutline,
  mdiCogOutline,
  mdiHelpCircleOutline,
  mdiBagChecked,
  mdiTagOutline,
} from "@mdi/js";

export interface ApiGuideDashboard {
  name: string | null;
  is_female: boolean | null;
  is_available: boolean | null;
  next_tour: {
    id: number;
    title: string;
    start: string | null;
    end: string | null;
    meeting_point: string | null;
    travelers: number | null;
    is_live: boolean | null;
  } | null;
  month_earnings: number | null;
  client_requests: number | null;
  new_assignments: number | null;
  week: { tour_id: number; title: string; subtitle: string | null; date: string | null }[] | null;
  offers_sent?: number | null;
  offers_accepted?: number | null;
  win_rate?: number | null;
  active_custom_bookings?: number | null;
}

export interface GuideUser {
  name: string;
  /** Line under the greeting (next tour, or "no tours soon"). */
  subtitle: string;
  /** Availability pill; `null` when the API doesn't say. */
  availability: string | null;
  available: boolean;
  /** For gendered Arabic copy ("متاحة" vs "متاح"). */
  female: boolean;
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
  /** Route (already locale-prefixed); items without one have no page yet. */
  to?: string;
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
  /** Bottom status pill (e.g. "3 new"); omitted when there's no real count. */
  badge?: string;
  tone: GuideWorkModeTone;
  /** Makes the whole card a link to that section. */
  to?: string;
  /** Only the featured card renders CTAs. */
  actions?: GuideWorkModeAction[];
}

export interface GuideUpcomingTour {
  title: string;
  meta: string;
  date: string;
}

export interface GuideDashboardData {
  user: GuideUser;
  stats: GuideStat[];
  nav: GuideNavItem[];
  workModes: GuideWorkMode[];
  upcoming: GuideUpcomingTour[];
}

export function useGuideDashboard() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar } = useMoney();
  const { user: account } = useAuth();
  const localePath = useLocalePath();

  const request = useAsyncData(
    () => `guide-dashboard-${locale.value}`,
    async () => {
      const res = await api<{ data?: ApiGuideDashboard } | ApiGuideDashboard>("tours/guide/dashboard");
      return ((res as { data?: ApiGuideDashboard }).data ?? res) as ApiGuideDashboard;
    },
    // Shared by the guide layout and several pages: "defer" keeps it to one
    // request per load (the default "cancel" re-sent it once per consumer).
    // The reactive key already refetches on a locale change.
    { dedupe: "defer" }
  );

  const dashboard = computed<GuideDashboardData>(() => {
    const d = request.data.value;
    const count = (n: number | null | undefined) => (typeof n === "number" ? n : null);
    const assignments = count(d?.new_assignments);
    const clientRequests = count(d?.client_requests);
    const customBookings = count(d?.active_custom_bookings);

    const next = d?.next_tour ?? null;
    const subtitle = next
      ? t("guide.subtitle_next", { title: next.title, date: formatDisplayDate(next.start, locale.value, { day: "numeric", month: "long" }) })
      : d
        ? t("guide.subtitle_none")
        : "";

    const stats: GuideStat[] = d
      ? [
          ...(d.month_earnings != null
            ? [{ value: sar(Number(d.month_earnings)), label: t("guide.stats.earnings"), tone: "earn" as const }]
            : []),
          ...(d.week ? [{ value: String(d.week.length), label: t("guide.stats.week_tours"), tone: "default" as const }] : []),
          ...(clientRequests != null ? [{ value: String(clientRequests), label: t("guide.stats.requests"), tone: "info" as const }] : []),
          ...(assignments != null ? [{ value: String(assignments), label: t("guide.stats.assignments"), tone: "accent" as const }] : []),
        ]
      : [];

    const badgeNew = (n: number | null) => (n == null ? undefined : n > 0 ? t("guide.modes.badge_new", { n }) : t("guide.modes.badge_none"));

    return {
      user: {
        name: d?.name || account.value?.name || "",
        subtitle,
        availability: d?.is_available == null ? null : t(d.is_available ? "guide.available_on" : "guide.available_off"),
        available: !!d?.is_available,
        female: !!d?.is_female,
      },
      stats,
      nav: [
        { icon: mdiViewGridOutline, label: t("guide.nav.home"), to: localePath("/guide") },
        {
          icon: mdiClipboardTextOutline,
          label: t("guide.nav.assignments"),
          to: localePath("/guide/assignments"),
          badge: assignments ? String(assignments) : undefined,
        },
        {
          icon: mdiAccountGroupOutline,
          label: t("guide.nav.requests"),
          badge: clientRequests ? String(clientRequests) : undefined,
          to: localePath("/guide/requests"),
        },
        { icon: mdiTagOutline, label: t("guide.nav.offers"), to: localePath("/guide/offers") },
        {
          icon: mdiBagChecked,
          label: t("guide.nav.custom_bookings"),
          badge: customBookings ? String(customBookings) : undefined,
          to: localePath("/guide/custom-bookings"),
        },
        { icon: mdiMapMarkerOutline, label: t("guide.nav.tours"), to: localePath("/guide/tours") },
        { icon: mdiCalendarCheckOutline, label: t("guide.nav.calendar"), to: localePath("/guide/calendar") },
        { icon: mdiCashMultiple, label: t("guide.nav.earnings"), to: localePath("/guide/earnings") },
        { icon: mdiStarOutline, label: t("guide.nav.account"), to: localePath("/guide/account") },
        { icon: mdiMessageStarOutline, label: t("guide.nav.reviews"), to: localePath("/guide/reviews") },
        { icon: mdiCogOutline, label: t("guide.nav.settings"), to: localePath("/guide/settings") },
        { icon: mdiHelpCircleOutline, label: t("guide.nav.help"), to: localePath("/guide/help"), spaced: true },
      ],
      workModes: [
        {
          title: t("guide.modes.assignments_t"),
          description: t("guide.modes.assignments_d"),
          badge: badgeNew(assignments),
          tone: "plain",
          to: localePath("/guide/assignments"),
        },
        {
          title: t("guide.modes.requests_t"),
          description: t("guide.modes.requests_d"),
          badge:
            clientRequests == null
              ? undefined
              : clientRequests > 0
                ? t("guide.modes.badge_match", { n: clientRequests })
                : t("guide.modes.badge_none"),
          tone: "plain",
          to: localePath("/guide/requests"),
        },
        { title: t("guide.modes.tours_t"), description: t("guide.modes.tours_d"), tone: "plain", to: localePath("/guide/tours") },
        // Private guiding has no guide-side endpoint yet.
        { title: t("guide.modes.private_t"), description: t("guide.modes.private_d"), badge: t("guide.modes.soon"), tone: "plain" },
      ],
      upcoming: (d?.week ?? []).map((w) => ({
        title: w.title,
        meta: w.subtitle ?? "",
        date: formatDisplayDate(w.date, locale.value, { day: "numeric", month: "short" }),
      })),
    };
  });

  return {
    dashboard,
    /** The API answer as-is (offer figures for the requests page). */
    raw: request.data,
    /** True once the API answered — gates the loading/error states. */
    loaded: computed(() => !!request.data.value),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}

/**
 * Refetch the dashboard after a change it reflects (availability, request /
 * assignment counts). The guide layout keeps it mounted, so a client-side
 * navigation would otherwise show the old copy until a full reload. Copies
 * cached for the other locale are dropped, so switching language refetches.
 */
export function refreshGuideDashboard() {
  const { locale } = useNuxtApp().$i18n;
  const current = `guide-dashboard-${unref(locale)}`;
  clearNuxtData((key) => key.startsWith("guide-dashboard-") && key !== current);
  return refreshNuxtData(current);
}
