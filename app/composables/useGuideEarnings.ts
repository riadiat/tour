/**
 * Earnings for the signed-in guide (`/guide/earnings`).
 *
 *   GET tours/guide/earnings?from=&to= 🔒 (backend reply 2026-12-09 §5.1) →
 *     { from, to, currency,
 *       totals { own, assignments, private, total },
 *       items[] { type, reference, title, date, amount } }
 *
 * Defaults to the current month server-side; the page asks for a whole
 * calendar year (the range may not exceed a year: `422 reason=range_too_long`).
 * Amounts are GROSS, before the platform's share (same as the dashboard's
 * `month_earnings`), so the page shows no fee / net / balance.
 *
 * Withdrawals (`tours/guide/payouts`) are on hold on the backend until the
 * payout rules are decided: the page keeps the withdraw button disabled.
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

/** own: the guide's own tours · assignment: a company job · private: a private request. */
export type EarningType = "own" | "assignment" | "private";

export const EARNING_TYPES: EarningType[] = ["own", "assignment", "private"];

export interface EarningRow {
  id: string;
  /** ISO date, for sorting and CSV export. */
  at: string;
  date: string;
  description: string;
  type: EarningType;
  /** Gross amount (before the platform's share). */
  amount: number | null;
}

export interface EarningMonth {
  /** 0–11. */
  month: number;
  label: string;
  net: number;
}

export interface EarningSource {
  type: EarningType;
  amount: number;
  /** Share of the total, 0–100. */
  share: number;
}

export interface GuideEarnings {
  currency: string;
  yearTotal: number | null;
  monthTotal: number | null;
  /** Change vs. the previous month, in percent; `null` when unknown. */
  monthChange: number | null;
  totals: Record<EarningType, number | null>;
  months: EarningMonth[];
  sources: EarningSource[];
  rows: EarningRow[];
}

export function earningTypeTone(type: EarningType): BadgeTone {
  return ({ own: "success", assignment: "info", private: "accent" } as const)[type];
}

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

function str(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

function num(...values: unknown[]): number | null {
  for (const v of values) {
    const n = typeof v === "string" && v.trim() ? Number(v.replace(/,/g, "")) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return null;
}

function typeOf(v: unknown): EarningType {
  const code = str(obj(v)?.value, v).toLowerCase();
  if (["assignment", "assignments", "company"].includes(code)) return "assignment";
  if (["private", "private_request", "custom"].includes(code)) return "private";
  return "own";
}

export function useGuideEarnings() {
  const api = useApi();
  const { locale } = useI18n();

  const year = ref(new Date().getFullYear());

  const request = useAsyncData(
    () => `guide-earnings-${year.value}-${locale.value}`,
    () => api<unknown>("tours/guide/earnings", { query: { from: `${year.value}-01-01`, to: `${year.value}-12-31` } }),
    { watch: [year, locale] }
  );

  // Shared date formatting: Gregorian, Riyadh time, Latin digits.
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });

  function toRow(r: Raw, i: number): EarningRow {
    const at = str(r.date);
    const reference = str(r.reference);
    return {
      id: `${reference || at}-${i}`,
      at,
      date: at ? fmt(at, { day: "numeric", month: "long" }) : "",
      description: [str(r.title), reference].filter(Boolean).join(" · "),
      type: typeOf(r.type),
      amount: num(r.amount),
    };
  }

  const earnings = computed<GuideEarnings | null>(() => {
    const root = obj(request.data.value);
    if (!root) return null;
    const d = obj(root.data) ?? root;
    const totals = obj(d.totals) ?? {};

    const rows = (Array.isArray(d.items) ? (d.items as unknown[]) : [])
      .map(obj)
      .filter((r): r is Raw => !!r)
      .map(toRow)
      .sort((a, b) => (b.at > a.at ? 1 : b.at < a.at ? -1 : 0));

    // Monthly bars, summed from the items (Riyadh calendar month).
    const byMonth = new Map<number, number>();
    for (const r of rows) {
      const m = /^\d{4}-(\d{2})/.exec(r.at);
      if (!m || r.amount == null) continue;
      const idx = Number(m[1]) - 1;
      byMonth.set(idx, (byMonth.get(idx) ?? 0) + r.amount);
    }
    const months: EarningMonth[] = Array.from({ length: 12 }, (_, i) => ({
      month: i,
      label: fmt(new Date(Date.UTC(year.value, i, 15)).toISOString(), { month: "short" }),
      net: byMonth.get(i) ?? 0,
    }));

    const now = new Date();
    const current = year.value === now.getFullYear() ? now.getMonth() : 11;
    const monthTotal = byMonth.get(current) ?? (rows.length ? 0 : null);
    const prev = current > 0 ? (byMonth.get(current - 1) ?? 0) : null;

    const byType: Record<EarningType, number | null> = {
      own: num(totals.own),
      assignment: num(totals.assignments, totals.assignment),
      private: num(totals.private),
    };
    const sourceList = EARNING_TYPES.map((type) => ({ type, amount: byType[type] ?? 0 })).filter((s) => s.amount > 0);
    const sourceTotal = sourceList.reduce((sum, s) => sum + s.amount, 0);

    return {
      currency: str(d.currency) || "SAR",
      yearTotal: num(totals.total) ?? (rows.length ? rows.reduce((a, r) => a + (r.amount ?? 0), 0) : null),
      monthTotal,
      monthChange: monthTotal != null && prev ? Math.round(((monthTotal - prev) / prev) * 100) : null,
      totals: byType,
      months,
      sources: sourceList.map((s) => ({ ...s, share: sourceTotal ? Math.round((s.amount / sourceTotal) * 100) : 0 })),
      rows,
    };
  });

  /** The last three years; the API caps a range at one year. */
  const years = computed(() => {
    const now = new Date().getFullYear();
    return [now, now - 1, now - 2];
  });

  return {
    year,
    years,
    earnings,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}
