/**
 * Earnings for the signed-in guide (`/guide/earnings`): balance, monthly
 * history, income sources, recent transactions and withdrawals.
 *
 * Endpoints (requested in BACKEND_REQUESTS.md #19, not live yet):
 *   GET  tours/guide/earnings?from=&to=   guide-mode bare `{ data }`
 *   GET  tours/guide/payouts              payout history (optional)
 *   POST tours/guide/payouts { amount }   request a withdrawal
 *
 * The response fields aren't documented, so the mapper accepts the usual
 * spellings and leaves out whatever is missing. Nothing is ever filled with
 * sample values. Until the endpoint ships it answers 404, which the page
 * shows as "not available yet" rather than as a load error.
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

/** own: the guide's private tour · assignment: a company job · tip · payout: a withdrawal. */
export type EarningType = "own" | "assignment" | "tip" | "payout";

/** pending: not released yet · available: can be withdrawn · paid: payout done. */
export type EarningStatus = "pending" | "available" | "paid";

export interface EarningRow {
  id: string;
  /** ISO date, for sorting and CSV export. */
  at: string;
  date: string;
  description: string;
  type: EarningType;
  gross: number | null;
  fee: number | null;
  net: number | null;
  status: EarningStatus;
  /** The API's own status label, when it sends one. */
  statusLabel: string;
}

export interface EarningMonth {
  /** 0–11. */
  month: number;
  label: string;
  net: number;
}

export interface EarningSource {
  type: Exclude<EarningType, "payout">;
  amount: number;
  /** Share of the month, 0–100. */
  share: number;
}

export interface GuideEarnings {
  yearTotal: number | null;
  pending: number | null;
  monthTotal: number | null;
  /** Change vs. the previous month, in percent; `null` when unknown. */
  monthChange: number | null;
  available: number | null;
  months: EarningMonth[];
  sources: EarningSource[];
  rows: EarningRow[];
  /** "Alinma · SA•• •••• 2209". */
  bank: string;
  /** "Every Thursday · on". */
  autoPayout: string;
  /** "3 December · 2,900 SAR". */
  lastPayout: string;
}

export function earningTypeTone(type: EarningType): BadgeTone {
  return ({ own: "success", assignment: "info", tip: "accent", payout: "neutral" } as const)[type];
}

export function earningStatusTone(status: EarningStatus): BadgeTone {
  return ({ pending: "accent", available: "teal", paid: "success" } as const)[status];
}

const TIP = ["tip", "tips", "gratuity"];
const ASSIGNMENT = ["assignment", "company", "company_tour", "assigned"];
const PAYOUT = ["payout", "withdrawal", "withdraw", "transfer", "bank_transfer"];

const PENDING = ["pending", "held", "on_hold", "processing", "in_transfer", "scheduled", "requested"];
const PAID = ["paid", "completed", "complete", "done", "transferred", "settled", "succeeded"];

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const arr = (...values: unknown[]): Raw[] => (values.find(Array.isArray) as Raw[] | undefined) ?? [];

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

/** `{ value, label }` or a bare string → `[value, label]`. */
function codeOf(v: unknown): [string, string] {
  const o = obj(v);
  if (o) return [str(o.value, o.key, o.code, o.slug).toLowerCase(), str(o.label, o.name, o.title)];
  return [str(v).toLowerCase(), ""];
}

/** Guide-mode endpoints answer `{ data }`; older ones a bare object. */
const unwrap = (res: unknown): Raw => {
  const root = obj(res);
  return obj(root?.data) ?? root ?? {};
};

export function useGuideEarnings() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const year = ref(new Date().getFullYear());

  const request = useAsyncData(
    () => `guide-earnings-${year.value}-${locale.value}`,
    () => api<unknown>("tours/guide/earnings", { query: { from: `${year.value}-01-01`, to: `${year.value}-12-31` } }),
    { watch: [year, locale] }
  );

  // Payout history is a nice-to-have: its failure never blocks the page.
  const payouts = useAsyncData(
    () => `guide-payouts-${locale.value}`,
    () => api<unknown>("tours/guide/payouts").catch(() => null),
    { watch: [locale] }
  );

  // Shared date formatting: Gregorian, Riyadh time, Latin digits.
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });

  function typeOf(r: Raw): EarningType {
    const [code] = codeOf(r.type ?? r.kind ?? r.source);
    if (PAYOUT.includes(code)) return "payout";
    if (TIP.includes(code)) return "tip";
    if (ASSIGNMENT.includes(code) || (!code && (r.assignment_id || obj(r.company)))) return "assignment";
    return "own";
  }

  function toRow(r: Raw, i: number): EarningRow {
    const type = typeOf(r);
    const [code, label] = codeOf(r.status);
    const status: EarningStatus = PENDING.includes(code) ? "pending" : PAID.includes(code) || type === "payout" ? "paid" : "available";
    const at = str(r.date, r.created_at, r.paid_at, r.requested_at);
    const title = str(r.description, r.tour_title, r.title, obj(r.tour)?.title);
    const code_ = str(r.booking_code, obj(r.booking)?.code);
    let net = num(r.net, r.amount_net);
    // A withdrawal leaves the balance: always show it as a negative amount.
    if (type === "payout" && net != null) net = -Math.abs(net);

    return {
      id: str(r.id, r.uuid) || `${at}-${i}`,
      at,
      date: at ? fmt(at, { day: "numeric", month: "long" }) : "",
      description: [title || (type === "payout" ? t("guide.earnings.payout_desc") : ""), code_].filter(Boolean).join(" · "),
      type,
      gross: type === "payout" ? null : num(r.gross, r.amount),
      fee: type === "payout" ? null : num(r.fee, r.platform_fee, r.commission),
      net: net ?? (type === "payout" ? -Math.abs(num(r.amount) ?? 0) : null),
      status,
      statusLabel: label,
    };
  }

  const earnings = computed<GuideEarnings | null>(() => {
    if (request.data.value == null) return null;
    const d = unwrap(request.data.value);
    const totals = obj(d.totals) ?? obj(d.summary) ?? {};
    const balance = obj(d.balance) ?? {};

    // Monthly bars: accept `by_month[] { month: "2026-03" | 3, net }`.
    const byMonth = new Map<number, number>();
    for (const m of arr(d.by_month, d.months, d.monthly)) {
      const key = str(m.month, m.date, m.period);
      const idx = /^\d{4}-\d{2}/.test(key) ? Number(key.slice(5, 7)) - 1 : Number(key) - 1;
      const value = num(m.net, m.amount, m.total, m.gross);
      if (idx >= 0 && idx < 12 && value != null) byMonth.set(idx, value);
    }
    const months: EarningMonth[] = Array.from({ length: 12 }, (_, i) => ({
      month: i,
      label: fmt(new Date(Date.UTC(year.value, i, 15)).toISOString(), { month: "short" }),
      net: byMonth.get(i) ?? 0,
    }));

    const now = new Date();
    const current = year.value === now.getFullYear() ? now.getMonth() : 11;
    const monthTotal = num(totals.month, totals.month_net, d.month_earnings) ?? (byMonth.has(current) ? byMonth.get(current)! : null);
    const prev = num(totals.previous_month, totals.prev_month) ?? byMonth.get(current - 1) ?? null;

    // Income sources for the current month.
    const rawSources = arr(d.sources, d.by_source);
    const sourceList = rawSources
      .map((s) => ({ type: typeOf(s), amount: num(s.amount, s.net, s.total) ?? 0 }))
      .filter((s): s is { type: EarningSource["type"]; amount: number } => s.type !== "payout" && s.amount > 0);
    const sourceTotal = sourceList.reduce((sum, s) => sum + s.amount, 0);
    const sources = sourceList.map((s) => ({ ...s, share: sourceTotal ? Math.round((s.amount / sourceTotal) * 100) : 0 }));

    const rows = arr(d.rows, d.transactions, d.items, d.data)
      .map(toRow)
      .sort((a, b) => (b.at > a.at ? 1 : b.at < a.at ? -1 : 0));

    // Payout account + schedule + last transfer, when the API sends them.
    const bank = obj(d.bank_account) ?? obj(d.bank) ?? {};
    const iban = str(bank.iban_last4, bank.last4, bank.iban);
    const bankLabel = [str(bank.bank_name, bank.name), iban ? `SA•• •••• ${iban.slice(-4)}` : ""].filter(Boolean).join(" · ");

    const auto = obj(d.auto_payout) ?? {};
    const autoDay = str(auto.day_label, auto.schedule_label, auto.day);
    const autoLabel =
      auto.enabled == null ? "" : [autoDay, t(auto.enabled ? "guide.earnings.auto_on" : "guide.earnings.auto_off")].filter(Boolean).join(" · ");

    // Payouts may come as `[]`, `data[]` or `data.items[]`.
    const p = payouts.data.value;
    const payoutList = arr(p, obj(p)?.data, obj(obj(p)?.data)?.items);
    const last = obj(d.last_payout) ?? payoutList.find((p) => PAID.includes(codeOf(p.status)[0])) ?? null;
    const lastAt = str(last?.paid_at, last?.date, last?.requested_at);
    const lastAmount = num(last?.amount);
    const lastLabel = last
      ? [lastAt ? fmt(lastAt, { day: "numeric", month: "long" }) : "", lastAmount != null ? sar(lastAmount) : ""].filter(Boolean).join(" · ")
      : "";

    return {
      yearTotal: num(totals.net, totals.year, totals.year_net, totals.total) ?? (byMonth.size ? [...byMonth.values()].reduce((a, b) => a + b, 0) : null),
      pending: num(balance.pending, totals.pending, d.pending_balance, d.pending),
      monthTotal,
      monthChange: monthTotal != null && prev ? Math.round(((monthTotal - prev) / prev) * 100) : null,
      available: num(balance.available, d.available_balance, totals.available),
      months,
      sources,
      rows,
      bank: bankLabel,
      autoPayout: autoLabel,
      lastPayout: lastLabel,
    };
  });

  /** Years the selector offers: from the API when it says, else the last three. */
  const years = computed(() => {
    const d = request.data.value == null ? {} : unwrap(request.data.value);
    const fromApi = arr(d.years).map((y) => num(y)).filter((y): y is number => y != null);
    if (fromApi.length) return fromApi.sort((a, b) => b - a);
    const now = new Date().getFullYear();
    return [now, now - 1, now - 2];
  });

  /* ------------------------------------------------------------ Withdraw */

  const withdrawing = ref(false);
  const withdrawError = ref("");

  async function withdraw() {
    const amount = earnings.value?.available;
    if (!amount || amount <= 0 || withdrawing.value) return false;
    withdrawing.value = true;
    withdrawError.value = "";
    try {
      await api("tours/guide/payouts", { method: "POST", body: { amount } });
      await Promise.all([request.refresh(), payouts.refresh()]);
      return true;
    } catch (e) {
      const data = (e as { data?: { message?: string } }).data;
      withdrawError.value = data?.message || t("guide.errors.generic");
      return false;
    } finally {
      withdrawing.value = false;
    }
  }

  const statusCode = computed(() => (request.error.value as { statusCode?: number } | null)?.statusCode);

  return {
    year,
    years,
    earnings,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    /** The endpoint isn't live yet (404/405): show "coming soon", not an error. */
    unavailable: computed(() => statusCode.value === 404 || statusCode.value === 405),
    refresh: request.refresh,
    withdraw,
    withdrawing,
    withdrawError,
  };
}
