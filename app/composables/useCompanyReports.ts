import type { CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

export interface ReportMonth {
  key: string;
  label: string;
  revenue: number;
  bookings: number;
}

export interface ReportTour {
  id: string;
  name: string;
  bookings: number;
  travelers: number | null;
  revenue: number;
  /** 0–100, of the period's total revenue. */
  share: number;
}

const rows = (v: unknown): RawRecord[] =>
  (Array.isArray(v) ? v : []).map((x) => rawObj(x)).filter((x): x is RawRecord => !!x);

/**
 * `by_month[]` → one row per month ("2026-12" → "ديسمبر"). Shared with the
 * dashboard's 6-month revenue card so both read the same numbers.
 */
export function reportMonths(res: unknown, locale: string): ReportMonth[] {
  return rows(rawData(res).by_month).map((m) => {
    const month = rawStr(m.month, m.period, m.label);
    const label = /^\d{4}-\d{2}/.test(month)
      ? formatDisplayDate(`${month.slice(0, 7)}-15T12:00:00Z`, locale, { month: "long" })
      : month;
    return {
      key: month,
      label,
      revenue: rawNum(m.revenue, m.total, m.amount) ?? 0,
      bookings: rawNum(m.bookings, m.bookings_count, m.count) ?? 0,
    };
  });
}

/**
 * Performance reports (`/company/reports`).
 *
 *   GET company/reports?from=Y-m-d&to=Y-m-d → { from, to,
 *     totals { revenue, bookings, travelers, cancelled }, by_month[], top_tours[] }
 *
 * Without from/to the API defaults to the last 6 months (the same request the
 * dashboard's revenue card makes). Item fields inside by_month[] / top_tours[]
 * aren't documented, so they're read defensively. `top_tours[].revenue` may
 * use a wider rule than `totals.revenue` (BACKEND_REQUESTS.md #16), so the
 * share column is capped at 100%.
 */
export function useCompanyReports() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar, number } = useMoney();

  /** Y-m-d, or "" for the API's default range. */
  const from = ref("");
  const to = ref("");

  const req = useAsyncData(
    () => `company-reports-${from.value}-${to.value}-${locale.value}`,
    () => {
      const query: Record<string, string> = {};
      if (from.value) query.from = from.value;
      if (to.value) query.to = to.value;
      return api<unknown>("company/reports", { query });
    },
    { watch: [from, to, locale] }
  );

  const data = computed(() => rawData(req.data.value));
  const totals = computed(() => rawObj(data.value.totals) ?? {});

  const range = computed(() => ({ from: rawStr(data.value.from), to: rawStr(data.value.to) }));
  const rangeText = computed(() => {
    const { from: a, to: b } = range.value;
    if (!a || !b) return "";
    // Date-only strings pinned to midday UTC so Riyadh time keeps the same day.
    const day = (d: string) => formatDisplayDate(`${d.slice(0, 10)}T12:00:00Z`, locale.value);
    return t("company.reports.subtitle", { from: day(a), to: day(b) });
  });

  const stats = computed<CompanyStat[]>(() => {
    const v = totals.value;
    const n = (x: number | null) => (x == null ? "—" : number(x));
    const revenue = rawNum(v.revenue);
    return [
      { key: "revenue", label: t("company.reports.stats.revenue"), value: revenue == null ? "—" : sar(revenue), caption: t("company.reports.stats.revenue_caption"), tone: "teal" },
      { key: "bookings", label: t("company.reports.stats.bookings"), value: n(rawNum(v.bookings)), tone: "teal" },
      { key: "travelers", label: t("company.reports.stats.travelers"), value: n(rawNum(v.travelers)), tone: "teal" },
      { key: "cancelled", label: t("company.reports.stats.cancelled"), value: n(rawNum(v.cancelled, v.cancellations)), tone: "teal" },
    ];
  });

  const months = computed(() => reportMonths(req.data.value, locale.value));

  const tours = computed<ReportTour[]>(() => {
    const total = rawNum(totals.value.revenue) ?? 0;
    return rows(data.value.top_tours).map((r, i) => {
      const tour = rawObj(r.tour) ?? {};
      const revenue = rawNum(r.revenue, r.total) ?? 0;
      return {
        id: rawStr(r.id, r.tour_id, tour.id) || String(i),
        name: rawText(r.title ?? r.name ?? tour.title ?? tour.name, locale.value),
        bookings: rawNum(r.bookings, r.bookings_count) ?? 0,
        travelers: rawNum(r.travelers, r.travelers_count),
        revenue,
        share: total > 0 ? Math.min(100, Math.round((revenue / total) * 100)) : 0,
      };
    });
  });

  const empty = computed(() => !months.value.length && !tours.value.length);

  return {
    from,
    to,
    range,
    rangeText,
    stats,
    months,
    tours,
    empty,
    pending: req.pending,
    error: req.error,
    refresh: req.refresh,
  };
}
