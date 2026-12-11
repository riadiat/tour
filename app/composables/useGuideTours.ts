/**
 * "My tours" for the signed-in guide (`/guide/tours`): the guide's own
 * published tours plus the company tours they lead.
 *
 *   GET tours/guide/tours 🔒 → data: [{ id, title, image, is_published, date,
 *        price, currency, bookings }], unpublished tours included (backend
 *        reply 2026-12-09 §5.1). `is_published: false` reads as a draft.
 *
 * Other spellings are still accepted so company-led tours can join the list
 * later without a rewrite. Nothing is filled with sample values.
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

/** own: the guide's private tour · company: a company tour the guide leads. */
export type GuideTourKind = "own" | "company";

export type GuideTourStatus = "published" | "accepted" | "pending" | "draft" | "paused";

export type GuideTourFilter = "all" | "own" | "company" | "drafts";

export interface GuideTourItem {
  id: string;
  kind: GuideTourKind;
  status: GuideTourStatus;
  statusLabel: string;
  title: string;
  /** "Riyadh · 5 hours". */
  meta: string;
  city: string;
  /** Company name for a company tour, empty for the guide's own. */
  company: string;
  /** "12 Dec · 4:00 PM", or the API's own label ("March season"). */
  next: string;
  /** Start of the next date, for the "this month" KPI. */
  nextAt: string;
  price: string;
  bookings: number | null;
  rating: number | null;
  /** Assignment id, to deep-link a company tour to its assignment details. */
  assignmentId: string;
}

export interface GuideTourStats {
  published: number;
  upcomingThisMonth: number;
  avgRating: number | null;
  totalBookings: number;
}

export function guideTourStatusTone(status: GuideTourStatus): BadgeTone {
  return ({ published: "success", accepted: "info", pending: "accent", draft: "neutral", paused: "warning" } as const)[status];
}

const PUBLISHED = ["published", "active", "approved", "live", "visible", "open"];
const ACCEPTED = ["accepted", "assigned", "confirmed", "upcoming", "scheduled", "in_progress"];
const PENDING = ["pending", "under_review", "in_review", "review", "submitted", "awaiting_approval"];
const DRAFT = ["draft", "incomplete", "new"];
const PAUSED = ["paused", "inactive", "suspended", "hidden", "disabled", "stopped", "unpublished"];

const COMPANY_KINDS = ["company", "assignment", "assigned", "operator", "partner"];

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

/** `{ value, label }` or a bare string → `[value, label]`. */
function codeOf(v: unknown): [string, string] {
  const o = obj(v);
  if (o) return [str(o.value, o.key, o.code, o.slug).toLowerCase(), str(o.label, o.name, o.title)];
  return [str(v).toLowerCase(), ""];
}

/** The list may come as `data[]`, `data.data[]`, `data.items[]` or `data.tours[]`. */
function listOf(res: unknown): { items: Raw[]; stats: Raw | null } {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  if (Array.isArray(data)) return { items: data as Raw[], stats: obj(root?.stats) ?? obj(obj(root?.meta)?.stats) };
  const d = obj(data);
  if (!d) return { items: [], stats: null };
  const items = [d.items, d.tours, d.data].find(Array.isArray) as Raw[] | undefined;
  return { items: items ?? [], stats: obj(d.stats) ?? obj(d.summary) ?? obj(obj(d.meta)?.stats) };
}

export function useGuideTours() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const request = useAsyncData(
    () => `guide-tours-${locale.value}`,
    () => api<unknown>("tours/guide/tours"),
    { watch: [locale] }
  );

  const raw = computed(() => listOf(request.data.value));

  // Shared date formatting: Gregorian, Riyadh time, Latin digits.
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });

  function nextLabel(at: string): string {
    if (!at || Number.isNaN(new Date(at).getTime())) return at;
    const date = fmt(at, { day: "numeric", month: "long" });
    // Date-only values ("2026-12-17") carry no time of day.
    const time = /\d:\d/.test(at) ? fmt(at, { hour: "numeric", minute: "2-digit" }) : "";
    return [date, time].filter(Boolean).join(" · ");
  }

  function durationOf(a: Raw, tour: Raw): string {
    const label = str(a.duration_label, tour.duration_label);
    if (label) return label;
    const hours = num(a.duration_hours, tour.duration_hours);
    if (hours != null) return plural(t, "guide.tours.hours", hours);
    return str(a.duration, tour.duration);
  }

  function toItem(a: Raw): GuideTourItem {
    const tour = obj(a.tour) ?? {};
    const company = obj(a.company) ?? obj(a.operator) ?? obj(tour.company);
    const city = obj(a.city) ?? obj(tour.city);

    const [kindCode] = codeOf(a.kind ?? a.type ?? a.source ?? a.role);
    const kind: GuideTourKind = COMPANY_KINDS.includes(kindCode) || (!kindCode && company) ? "company" : "own";

    const [code, label] = codeOf(a.status);
    let status: GuideTourStatus = kind === "company" ? "accepted" : "published";
    if (a.is_published === false || a.is_published === 0) status = "draft";
    else if (DRAFT.includes(code)) status = "draft";
    else if (PAUSED.includes(code)) status = "paused";
    else if (PENDING.includes(code)) status = "pending";
    else if (ACCEPTED.includes(code)) status = kind === "company" ? "accepted" : "published";
    else if (PUBLISHED.includes(code)) status = "published";

    const cityName = str(city?.name, a.city_name, typeof a.city === "string" ? a.city : "");
    const nextAt = str(a.date, a.next_date, a.next_trip_date, a.upcoming_date, a.next_departure, a.next_start, a.start_date);
    const price = num(a.price, a.price_per_person, a.price_from, tour.price);
    const currency = str(a.currency);

    return {
      id: str(a.id, a.uuid, tour.id),
      kind,
      status,
      statusLabel: label,
      title: str(a.title, a.name, tour.title, tour.name),
      meta: [cityName, durationOf(a, tour)].filter(Boolean).join(" · "),
      city: cityName,
      company: str(company?.name, a.company_name, a.operator_name),
      next: str(a.next_date_label, a.season_label) || nextLabel(nextAt),
      nextAt,
      price: price != null && price > 0 ? (currency && currency !== "SAR" ? `${price} ${currency}` : sar(price)) : "",
      bookings: num(a.bookings_count, a.total_bookings, a.bookings, a.travelers_count),
      rating: num(a.rating, a.average_rating, a.rating_avg, tour.rating),
      assignmentId: str(a.assignment_id, obj(a.assignment)?.id),
    };
  }

  const items = computed(() => raw.value.items.map(toItem).filter((i) => i.id));

  const stats = computed<GuideTourStats>(() => {
    const s = raw.value.stats ?? {};
    const list = items.value;
    const now = new Date();
    const thisMonth = list.filter((i) => {
      const d = new Date(i.nextAt);
      return !Number.isNaN(d.getTime()) && d >= now && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
    const rated = list.filter((i) => i.rating != null && i.rating > 0);
    const avg = rated.length ? rated.reduce((sum, i) => sum + (i.rating ?? 0), 0) / rated.length : null;
    return {
      published: num(s.published, s.published_count) ?? list.filter((i) => i.kind === "own" && i.status === "published").length,
      upcomingThisMonth: num(s.upcoming_this_month, s.upcoming_month, s.upcoming) ?? thisMonth,
      avgRating: num(s.avg_rating, s.average_rating, s.rating) ?? avg,
      totalBookings: num(s.total_bookings, s.bookings) ?? list.reduce((sum, i) => sum + (i.bookings ?? 0), 0),
    };
  });

  const statusCode = computed(() => (request.error.value as { statusCode?: number } | null)?.statusCode);

  return {
    items,
    stats,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    /** The endpoint isn't live yet (404/405): show "coming soon", not an error. */
    unavailable: computed(() => statusCode.value === 404 || statusCode.value === 405),
    refresh: request.refresh,
  };
}
