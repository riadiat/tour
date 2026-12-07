import type { CompanyStat, ReportInsight, ReportPeriod, TourReport } from "~/types/company";

/**
 * Performance reports (`/company/reports`): KPI tiles, per-tour table and
 * highlight cards for the selected period.
 *
 * BACKEND DEPENDENCY: `GET company/reports?from=&to=` exists and returns
 * `totals`, `by_month[]` and `top_tours[]` (backend reply §7), but the fields
 * inside them aren't documented, can't be checked without a company token, and
 * `totals.revenue` / `top_tours[].revenue` currently use different rules
 * (BACKEND_REQUESTS.md #16). Until both are settled this returns no data and
 * `available: false`. Fields the page needs:
 *   totals { bookings, revenue, occupancy_rate, rating, reviews_count },
 *   top_tours[] { id, title, bookings, occupancy_rate, revenue, rating, cancellations }.
 */
export function useCompanyReports() {
  const available = false;
  const period = ref<ReportPeriod>("30d");
  const stats = computed<CompanyStat[]>(() => []);
  const tours = computed<TourReport[]>(() => []);
  const insights = computed<ReportInsight[]>(() => []);

  return { available, period, stats, tours, insights };
}
