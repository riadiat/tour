/**
 * Shared readers for the offer cycle (jawlat-offer-cycle-frontend-2026-12-10.md).
 *
 * The guide and the company now share one offer body, one offer shape and one
 * custom-booking shape, so they are mapped here once:
 *
 *   Offer   { id, progress|status { value, label }, price_per_person,
 *             child_price_per_person, total_price, duration,
 *             program_stops [{ time, title }], included[], excluded[],
 *             free_cancellation_days, valid_until, expires_at (ISO),
 *             summary, notes, provider { type, name, is_female } }
 *
 *   Booking { id, code "CB-2026-0005", type, status { value, label },
 *             request { id, code, title }, city { id, name },
 *             date_from, date_to, month, travelers { adults, children, total },
 *             price_per_person, child_price_per_person, total,
 *             deposit_amount, deposit_paid_at, currency, program[],
 *             meeting_point, provider { type, name, is_female },
 *             customer { name, phone } | null, can_cancel }
 *
 * Errors carry their reason in `data.reason`; branch on it, not on the text.
 */
import type { BadgeTone } from "~/types/company";

export interface OfferStop {
  time: string;
  title: string;
}

/** One sent offer, formatted for display. */
export interface OfferView {
  id: string;
  /** `sent` | `accepted` | `declined` | `expired` (empty when unknown). */
  progress: string;
  progressLabel: string;
  progressTone: BadgeTone;
  price: string;
  childPrice: string;
  total: string;
  duration: string;
  stops: OfferStop[];
  included: string[];
  excluded: string[];
  /** "Free cancellation up to 3 days before", or "". */
  cancellation: string;
  /** "Valid until Friday 11 December", or "". */
  validUntil: string;
  notes: string;
  summary: string;
}

export type CustomBookingStatus = "awaiting_deposit" | "confirmed" | "completed" | "cancelled";

export interface CustomBookingView {
  id: string;
  code: string;
  status: CustomBookingStatus | string;
  statusLabel: string;
  statusTone: BadgeTone;
  requestCode: string;
  title: string;
  city: string;
  /** "10 – 11 January 2027", or "January 2027 (date to be set)". */
  dates: string;
  /** "2 adults · 1 child". */
  party: string;
  price: string;
  childPrice: string;
  total: string;
  deposit: string;
  depositPaidAt: string;
  program: OfferStop[];
  meetingPoint: string;
  providerName: string;
  providerType: string;
  customerName: string;
  /** Only after the deposit is confirmed. */
  customerPhone: string;
  canCancel: boolean;
}

export const OFFER_TONE: Record<string, BadgeTone> = {
  sent: "info",
  accepted: "success",
  declined: "neutral",
  expired: "neutral",
};

export const BOOKING_TONE: Record<string, BadgeTone> = {
  awaiting_deposit: "warning",
  confirmed: "success",
  completed: "teal",
  cancelled: "neutral",
};

/** "09:00 الدرعية" or `{ time, title }` → a stop. */
export function stopOf(v: unknown): OfferStop | null {
  const o = rawObj(v);
  if (o) {
    const title = rawStr(o.title, o.name, o.place);
    return title ? { time: rawStr(o.time), title } : null;
  }
  const text = rawStr(v);
  if (!text) return null;
  const m = /^(\d{1,2}:\d{2})\s*[-–—:·]?\s*(.+)$/.exec(text);
  return m ? { time: m[1]!, title: m[2]!.trim() } : { time: "", title: text };
}

const stopsOf = (...lists: unknown[]): OfferStop[] => {
  const list = lists.find((l) => Array.isArray(l) && l.length) as unknown[] | undefined;
  return (list ?? []).map(stopOf).filter((s): s is OfferStop => !!s);
};

const textList = (v: unknown): string[] =>
  (Array.isArray(v) ? v : []).map((x) => rawStr(rawObj(x)?.label, rawObj(x)?.name, rawObj(x)?.title, x)).filter(Boolean);

/** The reason of a failed offer-cycle call (`data.reason`, else the HTTP status). */
export function offerErrorReason(err: unknown): string {
  const { status, reason } = parseAuthError(err);
  if (reason) return reason;
  if (status === 409) return "already_offered";
  if (status === 410) return "request_closed";
  return "";
}

export function useOfferCycle() {
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });
  const money = (v: unknown) => {
    const n = rawNum(v);
    return n == null ? "" : sar(n);
  };
  const day = (v: string) =>
    v && !Number.isNaN(new Date(v).getTime()) ? fmt(v, { weekday: "long", day: "numeric", month: "long" }) : v;

  /** "10 – 11 January 2027"; a flexible booking shows its month until a day is set. */
  function dates(from: string, to: string, month: string): string {
    if (!from) {
      if (!/^\d{4}-\d{2}$/.test(month)) return "";
      return t("cycle.month_pending", { month: fmt(`${month}-15T12:00:00+03:00`, { month: "long", year: "numeric" }) });
    }
    return formatDisplayDateRange(from, to || from, locale.value, { day: "numeric", month: "long", year: "numeric" });
  }

  function party(adults: number | null, children: number | null, total: number | null): string {
    if (adults != null) return partyLabel(t, adults, children);
    return total != null ? plural(t, "count.people", total) : "";
  }

  function toOffer(raw: unknown): OfferView | null {
    const o = rawObj(raw);
    if (!o) return null;
    const [progress, label] = rawCode(o.progress ?? o.status);
    const cancelDays = rawNum(o.free_cancellation_days);
    const until = rawStr(o.expires_at, o.valid_until);
    return {
      id: rawStr(o.id),
      progress,
      progressLabel: label || (progress ? t(`cycle.offer_status.${progress}`) : ""),
      progressTone: OFFER_TONE[progress] ?? "neutral",
      price: money(o.price_per_person ?? o.price),
      childPrice: money(o.child_price_per_person ?? o.child_price),
      total: money(o.total_price ?? o.total),
      duration: rawStr(o.duration, rawObj(o.duration)?.label, o.accommodation),
      stops: stopsOf(o.program_stops, o.stops, o.program),
      included: textList(o.included),
      excluded: textList(o.excluded),
      cancellation: cancelDays && cancelDays > 0 ? plural(t, "cycle.free_cancellation", cancelDays) : "",
      validUntil: until ? day(until) : "",
      notes: rawStr(o.notes),
      summary: rawStr(o.summary),
    };
  }

  function toBooking(raw: unknown): CustomBookingView | null {
    const b = rawObj(raw);
    if (!b) return null;
    const [status, statusLabel] = rawCode(b.status);
    const req = rawObj(b.request) ?? {};
    const trav = rawObj(b.travelers) ?? {};
    const provider = rawObj(b.provider) ?? {};
    const customer = rawObj(b.customer) ?? {};
    const city = rawText(rawObj(b.city)?.name, locale.value) || rawStr(b.city);
    const paidAt = rawStr(b.deposit_paid_at);
    return {
      id: rawStr(b.id),
      code: rawStr(b.code),
      status,
      statusLabel: statusLabel || (status ? t(`cycle.booking_status.${status}`) : ""),
      statusTone: BOOKING_TONE[status] ?? "neutral",
      requestCode: rawStr(req.code, req.reference),
      title: rawStr(req.title, b.title) || (city ? t("cycle.trip_to", { city }) : t("cycle.custom_trip")),
      city,
      dates: dates(rawStr(b.date_from), rawStr(b.date_to), rawStr(b.month)),
      party: party(rawNum(trav.adults), rawNum(trav.children), rawNum(trav.total)),
      price: money(b.price_per_person),
      childPrice: money(b.child_price_per_person),
      total: money(b.total),
      deposit: money(b.deposit_amount),
      depositPaidAt: paidAt ? day(paidAt) : "",
      program: stopsOf(b.program_stops, b.program),
      meetingPoint: rawStr(rawObj(b.meeting_point)?.name, b.meeting_point),
      providerName: rawStr(provider.name),
      providerType: rawStr(provider.type),
      customerName: rawStr(customer.name, customer.first_name),
      customerPhone: rawStr(customer.phone),
      canCancel: b.can_cancel === true,
    };
  }

  return { toOffer, toBooking, party, money, day };
}
