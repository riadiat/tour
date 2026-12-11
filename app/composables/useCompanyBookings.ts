import type { BadgeTone, CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Every booking on the company's tours (`/company/bookings`).
 *
 *   GET company/bookings?tour_id=&status=&date_from=&date_to= 🔒 (backend
 *   reply §7). Company-cycle doc §7 adds `id`, `reference`, `travelers
 *   { adults, children, total }`, `paid` and `created_at` beside the old keys. Item fields aren't documented, so they're read defensively
 *   (BACKEND_REQUESTS.md #24). Tabs are derived from each booking's status
 *   and trip dates in the browser.
 */
export type BookingFilter = "all" | "upcoming" | "awaiting_payment" | "ongoing" | "completed" | "cancelled";

export interface CompanyBookingRow {
  code: string;
  customer: string;
  tour: string;
  dates: string;
  travelers: number | null;
  amount: number | null;
  payment: { label: string; tone: BadgeTone } | null;
  status: { label: string; tone: BadgeTone };
  /** Derived flags used by the tabs and KPI tiles. */
  flags: Record<Exclude<BookingFilter, "all">, boolean>;
  startsAt: Date | null;
}

const CANCELLED = ["cancelled", "canceled", "refunded", "void", "rejected"];
const UNPAID = ["unpaid", "pending", "pending_payment", "awaiting_payment", "not_paid", "failed"];
const PARTIAL = ["deposit", "deposit_paid", "partial", "partially_paid"];
const PAID = ["paid", "full", "fully_paid", "completed", "captured"];
const REFUNDED = ["refunded", "refund"];

const STATUS_TONES: [string[], BadgeTone][] = [
  [CANCELLED, "neutral"],
  [["confirmed", "paid", "active", "approved"], "success"],
  [["ongoing", "in_progress", "running", "started"], "purple"],
  [["no_guide", "needs_guide", "unassigned"], "danger"],
  [["completed", "done", "finished"], "teal"],
];

const toneOf = (code: string, fallback: BadgeTone = "info") =>
  STATUS_TONES.find(([codes]) => codes.includes(code))?.[1] ?? fallback;

const asDate = (v: string) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};

export function useCompanyBookings() {
  const { t, te, locale } = useI18n();
  const { number } = useMoney();
  const route = useRoute();

  const filter = ref<BookingFilter>("upcoming");
  const search = ref(typeof route.query.q === "string" ? route.query.q : "");
  if (search.value) filter.value = "all";
  const q = useDebouncedSearch(search);

  // Tabs → ?status=, search → ?q= (the server filters and pages).
  const list = useCompanyList("bookings", "company/bookings", ["bookings"], () => ({
    status: filter.value === "all" ? undefined : filter.value,
    q: q.value,
  }));

  const fmt = (d: Date, withMonth: boolean) =>
    formatDisplayDate(d, locale.value, {
      day: "numeric",
      ...(withMonth ? { month: "long" } : {}),
      timeZone: EVENT_TIME_ZONE,
      numberingSystem: "latn",
    });

  /** "12–14 فبراير", "3 مارس", or the label the API sends. */
  function rangeLabel(from: Date | null, to: Date | null): string {
    if (!from) return "";
    if (!to || to.toDateString() === from.toDateString()) return fmt(from, true);
    // Same month: "12–14 فبراير" in Arabic, "February 12–14" in English.
    if (from.getMonth() === to.getMonth()) {
      return locale.value === "en" ? `${fmt(from, true)}–${fmt(to, false)}` : `${fmt(from, false)}–${fmt(to, true)}`;
    }
    return `${fmt(from, true)} – ${fmt(to, true)}`;
  }

  function toRow(b: RawRecord): CompanyBookingRow {
    const tour = rawObj(b.tour) ?? {};
    const customer = rawObj(b.customer) ?? rawObj(b.user) ?? {};
    const departure = rawObj(b.departure) ?? {};
    const from = asDate(rawStr(b.date_from, b.trip_date, departure.date_from, b.start_date, b.date));
    const to = asDate(rawStr(b.date_to, departure.date_to, b.end_date)) ?? from;

    const [statusCode, statusLabel] = rawCode(b.status);
    const [payCode, payLabel] = rawCode(b.payment_status ?? rawObj(b.payment)?.status);
    const depositRate = rawNum(b.deposit_rate, b.deposit_percent);

    const now = new Date();
    const cancelled = CANCELLED.includes(statusCode);
    const awaiting =
      !cancelled && (UNPAID.includes(payCode) || PARTIAL.includes(payCode) || statusCode === "pending_payment" || b.paid === false);
    const ongoing = !cancelled && !!from && !!to && from <= now && now <= new Date(to.getTime() + 864e5);
    const completed = !cancelled && (statusCode === "completed" || (!!to && new Date(to.getTime() + 864e5) < now));
    const upcoming = !cancelled && !!from && from > now;

    let payment: CompanyBookingRow["payment"] = null;
    // `paid` (company-cycle doc §7) when there's no payment status.
    if (!payCode && !payLabel && typeof b.paid === "boolean") {
      payment = b.paid
        ? { label: t("company.bookings.payment.paid"), tone: "success" }
        : { label: t("company.bookings.payment.unpaid"), tone: "danger" };
    } else if (payCode || payLabel) {
      const tone: BadgeTone = PAID.includes(payCode) ? "success" : PARTIAL.includes(payCode) ? "accent" : REFUNDED.includes(payCode) ? "neutral" : "danger";
      const fallback = PARTIAL.includes(payCode) && depositRate
        ? t("company.bookings.payment.deposit", { n: depositRate })
        : t(`company.bookings.payment.${tone === "success" ? "paid" : tone === "neutral" ? "refunded" : tone === "accent" ? "partial" : "unpaid"}`);
      payment = { label: payLabel || fallback, tone };
    }

    return {
      code: rawStr(b.code, b.reference, b.booking_code, b.id),
      customer: rawStr(customer.name, b.customer_name, b.name),
      tour: rawText(tour.title ?? b.tour_title ?? b.title, locale.value),
      dates: rawStr(b.dates_label, b.trip_date_label) || rangeLabel(from, to),
      travelers: rawNum(rawObj(b.travelers)?.total, b.travelers_count, b.people, b.seats, b.persons),
      amount: rawNum(b.total, b.amount, b.total_price, b.price),
      payment,
      status: {
        label: statusLabel || (te(`company.bookings.status.${statusCode}`) ? t(`company.bookings.status.${statusCode}`) : statusCode || "—"),
        tone: toneOf(statusCode),
      },
      flags: { upcoming, awaiting_payment: awaiting, ongoing, completed, cancelled },
      startsAt: from,
    };
  }

  const rows = computed(() => list.items.value.map(toRow).filter((r) => r.code));

  // A server-paged list is already filtered by ?status= / ?q=. A whole list
  // returned at once (no `meta`) is filtered here instead.
  const filtered = computed(() => {
    if (list.meta.value) return rows.value;
    const q = search.value.trim().toLowerCase();
    return rows.value.filter(
      (r) =>
        (filter.value === "all" || r.flags[filter.value]) &&
        (!q || r.code.toLowerCase().includes(q) || r.customer.toLowerCase().includes(q))
    );
  });

  const { visible, pager } = useCompanyPager(filtered, list);

  const stats = computed<CompanyStat[]>(() => {
    const s = list.stats.value ?? {};
    const now = Date.now();
    const week = rows.value.filter((r) => r.startsAt && r.startsAt.getTime() >= now && r.startsAt.getTime() - now <= 7 * 864e5).length;
    const thisMonth = (r: CompanyBookingRow) =>
      !!r.startsAt && r.startsAt.getMonth() === new Date().getMonth() && r.startsAt.getFullYear() === new Date().getFullYear();
    const tile = (key: string, value: number | null, tone: CompanyStat["tone"]): CompanyStat => ({
      key,
      value: value == null ? "—" : number(value),
      caption: t(`company.bookings.stats.${key}`),
      tone,
    });
    return [
      tile("active", rawNum(s.active) ?? rows.value.filter((r) => !r.flags.cancelled && !r.flags.completed).length, "info"),
      tile("awaiting_payment", rawNum(s.awaiting_payment, s.pending_payment) ?? rows.value.filter((r) => r.flags.awaiting_payment).length, "accent"),
      tile("this_week", rawNum(s.this_week, s.trips_this_week) ?? week, "success"),
      tile("cancelled_month", rawNum(s.cancelled_this_month, s.cancelled) ?? rows.value.filter((r) => r.flags.cancelled && thisMonth(r)).length, "danger"),
    ];
  });

  return { ...list, rows, filtered, visible, pager, stats, filter, search };
}
