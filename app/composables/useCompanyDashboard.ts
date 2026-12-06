/**
 * Shared chrome for the tourism-company dashboard (`/company/**`).
 *
 * Owns only what the layout (topbar + sidebar) needs: the signed-in company
 * identity and the navigation. Each screen keeps its own demo data in its own
 * composable (`useCompanyRequests`, `useCompanyBooking`, …), so screens stay
 * independent and this file never grows with screen content.
 *
 * There is no live company endpoint yet; `user` is demo data (locale picked
 * with `locale.value`, the project convention). Nav labels are UI strings and
 * live in i18n under `company.nav.*`.
 */
import {
  mdiViewGridOutline,
  mdiInboxArrowDownOutline,
  mdiMapOutline,
  mdiCalendarBlankOutline,
  mdiAccountMultipleOutline,
  mdiChartBar,
  mdiStarOutline,
  mdiCreditCardOutline,
  mdiCogOutline,
  mdiHelpCircleOutline,
} from "@mdi/js";

export interface CompanyUser {
  /** Contact/owner name — seeds the topbar avatar initial. */
  name: string;
  /** Company display name (avatar alt / tooltip). */
  company: string;
}

export interface CompanyNavItem {
  /** MDI path constant from `@mdi/js`. */
  icon: string;
  label: string;
  /** Route target, already locale-prefixed. */
  to: string;
  /** Trailing count pill (orange in the design). */
  badge?: string;
}

/** Nav sections: `main` is the primary list, `footer` sits under a divider. */
export interface CompanyNav {
  main: CompanyNavItem[];
  footer: CompanyNavItem[];
}

/** Every dashboard route lives under this base. */
export const COMPANY_BASE = "/company";

export function useCompanyDashboard() {
  const { t, locale } = useI18n();
  const localePath = useLocalePath();

  const to = (path = "") => localePath(`${COMPANY_BASE}${path}`);

  const user = computed<CompanyUser>(() => {
    const ar = locale.value === "ar";
    return {
      name: ar ? "نورة" : "Noura",
      company: ar ? "شركة واحة العلا للسياحة" : "AlUla Oasis Tourism Co.",
    };
  });

  const nav = computed<CompanyNav>(() => ({
    main: [
      { icon: mdiViewGridOutline, label: t("company.nav.dashboard"), to: to() },
      {
        icon: mdiInboxArrowDownOutline,
        label: t("company.nav.requests"),
        to: to("/requests"),
        badge: "5",
      },
      { icon: mdiMapOutline, label: t("company.nav.tours"), to: to("/tours") },
      { icon: mdiCalendarBlankOutline, label: t("company.nav.bookings"), to: to("/bookings") },
      { icon: mdiAccountMultipleOutline, label: t("company.nav.customers"), to: to("/customers") },
      { icon: mdiChartBar, label: t("company.nav.reports"), to: to("/reports") },
      { icon: mdiStarOutline, label: t("company.nav.reviews"), to: to("/reviews") },
      { icon: mdiCreditCardOutline, label: t("company.nav.payments"), to: to("/payments") },
      { icon: mdiCogOutline, label: t("company.nav.settings"), to: to("/settings") },
    ],
    footer: [{ icon: mdiHelpCircleOutline, label: t("company.nav.help"), to: to("/help") }],
  }));

  return { user, nav, to };
}
