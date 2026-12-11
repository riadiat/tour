/**
 * Shared chrome for the tourism-company dashboard (`/company/**`).
 *
 * Owns only what the layout (topbar + sidebar) needs: the signed-in company
 * identity and the navigation. Each screen keeps its own demo data in its own
 * composable (`useCompanyRequests`, `useCompanyBooking`, …), so screens stay
 * independent and this file never grows with screen content.
 *
 * `user` is the signed-in account (`useAuth().user`, loaded from `GET user/me`
 * by the `auth` middleware). The company's display name would come from
 * `GET company/profile`, whose response shape isn't documented yet, so the
 * account name is used for both. Nav labels live in i18n under `company.nav.*`;
 * count badges come from `GET company/dashboard → nav_badges` (see the layout).
 */
import {
  mdiViewGridOutline,
  mdiInboxArrowDownOutline,
  mdiTagOutline,
  mdiBagChecked,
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
  const { t } = useI18n();
  const localePath = useLocalePath();
  const { user: account } = useAuth();

  const to = (path = "") => localePath(`${COMPANY_BASE}${path}`);

  const user = computed<CompanyUser>(() => ({
    name: account.value?.name ?? "",
    company: account.value?.name ?? "",
  }));

  const nav = computed<CompanyNav>(() => ({
    main: [
      { icon: mdiViewGridOutline, label: t("company.nav.dashboard"), to: to() },
      { icon: mdiInboxArrowDownOutline, label: t("company.nav.requests"), to: to("/requests") },
      { icon: mdiTagOutline, label: t("company.nav.offers"), to: to("/offers") },
      { icon: mdiBagChecked, label: t("company.nav.custom_bookings"), to: to("/custom-bookings") },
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
