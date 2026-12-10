/**
 * Client trip requests for the signed-in guide (`/guide/requests`).
 *
 * Endpoints (tours-website-frontend.md §6), guide-mode bare `{ data }`:
 *   GET  tours/guide/requests
 *   GET  tours/guide/requests/{id}/offer-terms
 *   POST tours/guide/requests/{id}/offers
 *        { price_per_person, duration?, stops[] { time, title }, template_id? }
 *
 *   GET  tours/guide/requests/{id}   (one request, same item shape)
 *
 * Item fields (backend reply 2026-12-09b §3): `city { id, name }`, `adults`,
 * `children`, `type { value, label }`, `date_mode` (`flexible` | `exact`),
 * `month` (`YYYY-MM` for a flexible request, else null), `duration_days`,
 * plus the older `group`, `people`, `destination`, `start`, `end`. A flexible
 * request stores the month's 1st day in `start`, so `month` is shown instead.
 * The detail page reads its request from the list and falls back to the
 * single-request GET (closed / already-offered requests aren't listed).
 * Anything missing is left out; nothing is ever filled with sample values.
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

/** open: still takes offers · offered: the guide sent one · accepted · closed (expired/declined). */
export type GuideRequestStatus = "open" | "offered" | "accepted" | "closed";

export type GuideRequestFilter = GuideRequestStatus;

export interface GuideRequestPill {
  label: string;
  tone: BadgeTone;
}

export interface GuideRequestItem {
  id: string;
  status: GuideRequestStatus;
  title: string;
  /** Group type pill ("نسائية", "عائلية"…); null when the API sends none. */
  type: GuideRequestPill | null;
  client: string;
  /** Line under the client name ("Member since 2025", "New client"). */
  clientMeta: string;
  city: string;
  /** "20 – 21 Dec". */
  dates: string;
  travelers: number | null;
  /** "4 women", "7 people". */
  group: string;
  budget: string;
  /** Budget per group as a number, for the offer total hint. */
  budgetValue: number | null;
  /** Deadline / state pill in the "offer deadline" column. */
  deadline: GuideRequestPill;
  /** Full deadline date for the detail page. */
  deadlineAt: string;
  notes: string;
  /** Extra free-form lines (interests, language, meeting point…). */
  details: { label: string; value: string }[];
}

export interface GuideRequestStats {
  matched: number;
  /** null while there's no sent-offers source (shown as "—", never a false 0). */
  sent: number | null;
  accepted: number | null;
  /** 0–100, or null when no offer was decided yet / unknown. */
  winRate: number | null;
}

/**
 * BACKEND DEPENDENCY: `GET tours/guide/offers?status=sent|accepted|expired|declined`
 * doesn't exist yet (404, 2026-12-09), and `GET tours/guide/requests` returns
 * only open requests the guide hasn't offered on. Expected item:
 *   { id, status { value: sent|accepted|expired|declined, label },
 *     price_per_person, total_price, created_at,
 *     request { id, code, city { id, name }, date_from, date_to, dates_flexible,
 *               people { adults, children, total }, type { value, label } },
 *     customer { first_name } }
 * plus optional `meta.stats { sent, accepted, win_rate }`. Flip this on when
 * it ships: until then it isn't called (no 404s), and the sent / accepted /
 * ended tabs and KPIs say "coming soon" instead of claiming zero.
 */
export const GUIDE_OFFERS_AVAILABLE = false;

export interface GuideOfferTerms {
  /** Platform commission in percent. */
  commission: number | null;
  /** How long a sent offer stays open, in hours. */
  validHours: number | null;
  /** Published tours the guide can start the offer from. */
  templates: { id: string; title: string }[];
}

export interface GuideOfferPayload {
  price_per_person: number;
  duration?: string;
  stops: { time: string; title: string }[];
  template_id?: string;
}

const OPEN = ["open", "new", "pending", "matched", "active", "waiting", "awaiting_offers"];
const OFFERED = ["offered", "sent", "offer_sent", "submitted", "quoted"];
const ACCEPTED = ["accepted", "won", "booked", "confirmed", "approved", "paid"];
const CLOSED = ["closed", "expired", "ended", "lost", "rejected", "declined", "cancelled", "canceled", "finished"];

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

function bool(...values: unknown[]): boolean | null {
  for (const v of values) {
    if (typeof v === "boolean") return v;
    if (v === 1 || v === "1" || v === "true") return true;
    if (v === 0 || v === "0" || v === "false") return false;
  }
  return null;
}

/** `{ value, label }` or a bare string → `[value, label]`. */
function codeOf(v: unknown): [string, string] {
  const o = obj(v);
  if (o) return [str(o.value, o.key, o.code, o.slug).toLowerCase(), str(o.label, o.name, o.title)];
  return [str(v).toLowerCase(), ""];
}

/** The list may come as `data[]`, `data.data[]`, `data.items[]` or `data.requests[]`. */
function listOf(res: unknown): { items: Raw[]; stats: Raw | null } {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  if (Array.isArray(data)) return { items: data as Raw[], stats: obj(root?.stats) ?? obj(obj(root?.meta)?.stats) };
  const d = obj(data);
  if (!d) return { items: [], stats: null };
  const items = [d.items, d.requests, d.data].find(Array.isArray) as Raw[] | undefined;
  return { items: items ?? [], stats: obj(d.stats) ?? obj(d.summary) ?? obj(obj(d.meta)?.stats) };
}

/** Group type → pill tint (women purple, family blue, school green). */
function typeTone(code: string): BadgeTone {
  if (/wom|female|lad|نسائ/.test(code)) return "purple";
  if (/famil|عائل/.test(code)) return "info";
  if (/school|edu|student|تعليم|مدرس/.test(code)) return "success";
  if (/corp|compan|business|شرك/.test(code)) return "teal";
  return "neutral";
}

export function useGuideRequests() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const request = useAsyncData(
    () => `guide-requests-${locale.value}`,
    () => api<unknown>("tours/guide/requests"),
    { watch: [locale] }
  );

  const raw = computed(() => listOf(request.data.value));

  // The guide's sent offers (see GUIDE_OFFERS_AVAILABLE).
  const offersRequest = useAsyncData(
    () => `guide-offers-${locale.value}`,
    () => (GUIDE_OFFERS_AVAILABLE ? api<unknown>("tours/guide/offers").catch(() => null) : Promise.resolve(null)),
    { watch: [locale] }
  );
  const offersRaw = computed(() => listOf(offersRequest.data.value));
  const offersAvailable = computed(() => GUIDE_OFFERS_AVAILABLE && offersRequest.data.value != null);

  /** An offer row → the request it answers, carrying the offer's state. */
  function offerAsRequest(o: Raw): Raw {
    const req = obj(o.request) ?? obj(o.trip_request) ?? {};
    const [code] = codeOf(o.status);
    const status = ACCEPTED.includes(code) ? "accepted" : CLOSED.includes(code) ? "closed" : "offered";
    return {
      ...req,
      id: str(req.id, req.code, o.request_id),
      status,
      client: obj(o.customer) ?? obj(req.customer) ?? undefined,
      client_name: str(obj(o.customer)?.first_name, obj(o.customer)?.name),
      my_offer: o,
    };
  }

  // Gregorian, Riyadh time, Latin digits (project convention).
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });

  /** "20 – 21 Dec" when both ends share a month, else each date in full. */
  function dateRange(start: string, end: string): string {
    if (!start) return "";
    const a = new Date(start);
    const b = end ? new Date(end) : null;
    if (Number.isNaN(a.getTime())) return start;
    if (!b || Number.isNaN(b.getTime()) || a.toDateString() === b.toDateString()) {
      return fmt(start, { day: "numeric", month: "long" });
    }
    if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) {
      return `${fmt(start, { day: "numeric" })} – ${fmt(end, { day: "numeric", month: "long" })}`;
    }
    return `${fmt(start, { day: "numeric", month: "short" })} – ${fmt(end, { day: "numeric", month: "short" })}`;
  }

  /** "January 2027". */
  function monthLabel(start: string): string {
    return Number.isNaN(new Date(start).getTime()) ? start : fmt(start, { month: "long", year: "numeric" });
  }

  /** "January 2027 (flexible ± 3 days)". */
  function flexibleMonth(start: string): string {
    return `${monthLabel(start)} ${t("guide.requests.flexible")}`;
  }

  /**
   * Requests sent before the date-range picker carried only a month, stored
   * as its 1st day with no end: show the month, never "1 February".
   */
  function monthOnly(start: string, end: string): boolean {
    return !!start && !end && /^\d{4}-\d{2}-01$/.test(start.slice(0, 10));
  }

  function deadlinePill(status: GuideRequestStatus, deadlineAt: string, label: string): GuideRequestPill {
    if (status === "offered") return { label: t("guide.requests.state.offered"), tone: "success" };
    if (status === "accepted") return { label: t("guide.requests.state.accepted"), tone: "success" };
    if (status === "closed") return { label: label || t("guide.requests.state.closed"), tone: "neutral" };

    const at = deadlineAt ? new Date(deadlineAt).getTime() : NaN;
    if (Number.isNaN(at)) return { label: t("guide.requests.state.open"), tone: "teal" };
    const hours = (at - Date.now()) / 3_600_000;
    if (hours <= 0) return { label: t("guide.requests.state.closed"), tone: "neutral" };
    const left =
      hours < 24
        ? t("guide.requests.left_hours", { n: Math.max(1, Math.round(hours)) })
        : hours < 48
          ? t("guide.requests.left_day")
          : t("guide.requests.left_days", { n: Math.round(hours / 24) });
    return { label: left, tone: hours < 12 ? "accent" : hours < 48 ? "warning" : "neutral" };
  }

  function toItem(r: Raw): GuideRequestItem {
    const client = obj(r.client) ?? obj(r.customer) ?? obj(r.user) ?? obj(r.traveler) ?? {};
    const city = obj(r.city) ?? obj(r.destination);
    const budgetObj = obj(r.budget);

    const [code, label] = codeOf(r.status);
    const [groupCode, groupLabel] = codeOf(r.group_type ?? r.audience ?? r.trip_type ?? r.request_type ?? r.category ?? r.type ?? r.group);
    // A bare Arabic string ("نسائية") is already a label; a bare slug isn't.
    const typeLabel = groupLabel || str(r.group_type_label) || (/[^\x00-\x7F]/.test(groupCode) ? groupCode : "");

    const start = str(r.date_from, r.start_date, r.start, r.starts_at, r.date);
    const end = str(r.date_to, r.end_date, r.end, r.ends_at);
    // The client picks a month ("flexible ± 3 days") or exact dates; the API
    // stores the month as its 1st day, so a flexible request must not read "1 Jan".
    const [dateMode] = codeOf(r.date_mode);
    const flexible = dateMode ? dateMode === "flexible" : !!bool(r.dates_flexible, r.is_flexible, r.flexible_dates, r.flexible);
    // `month` ("2027-01") is the flexible request's real choice; `start` is its 1st day.
    const month = /^\d{4}-\d{2}$/.test(str(r.month)) ? `${str(r.month)}-01` : "";
    const durationDays = num(r.duration_days);
    const deadlineAt = str(r.offers_deadline, r.deadline, r.expires_at, r.respond_by, r.closes_at);

    const offered = r.has_offer === true || r.offered === true || !!obj(r.my_offer) || !!obj(r.offer);
    const deadlinePassed = deadlineAt ? new Date(deadlineAt).getTime() < Date.now() : false;

    let status: GuideRequestStatus = "open";
    if (ACCEPTED.includes(code)) status = "accepted";
    else if (CLOSED.includes(code)) status = "closed";
    else if (OFFERED.includes(code) || offered) status = "offered";
    else if (OPEN.includes(code) || !code) status = deadlinePassed ? "closed" : "open";

    // Head count: adults + children as the client entered them. `group` is the
    // request type ("فرد أو عائلة"), never the count.
    const party = obj(r.people) ?? obj(r.participants) ?? obj(r.travelers) ?? {};
    const adults = num(r.adults, r.adults_count, party.adults);
    const children = num(r.children, r.children_count, party.children);
    const travelers =
      num(r.travelers_count, r.people, r.persons, r.group_size, party.total, typeof r.travelers === "object" ? null : r.travelers, typeof r.participants === "object" ? null : r.participants) ??
      (adults != null ? adults + (children ?? 0) : null);
    const groupText =
      adults != null
        ? t("guide.requests.party", { adults, children: children ?? 0 })
        : travelers != null
          ? t("guide.requests.people", { n: travelers })
          : "";

    const budgetFrom = num(r.budget_from, r.budget_min, budgetObj?.from, budgetObj?.min);
    const budgetTo = num(r.budget_to, r.budget_max, budgetObj?.to, budgetObj?.max);
    const budgetValue = num(typeof r.budget === "object" ? null : r.budget, budgetObj?.amount, r.budget_amount);
    const budget =
      budgetValue != null
        ? sar(budgetValue)
        : budgetFrom != null && budgetTo != null
          ? `${sar(budgetFrom)} – ${sar(budgetTo)}`
          : budgetFrom != null
            ? t("guide.requests.from", { v: sar(budgetFrom) })
            : budgetTo != null
              ? t("guide.requests.up_to", { v: sar(budgetTo) })
              : str(r.budget_label);

    const joined = str(client.member_since, client.joined_year, client.created_at);
    const year = /^\d{4}/.test(joined) ? joined.slice(0, 4) : "";
    const clientMeta =
      str(client.subtitle, client.kind_label, r.client_note) ||
      (year ? t("guide.requests.member_since", { year }) : client.is_new === true ? t("guide.requests.new_client") : "");

    const details = [
      { label: t("guide.requests.f.language"), value: str(r.language, obj(r.language)?.name) },
      { label: t("guide.requests.f.interests"), value: Array.isArray(r.interests) ? (r.interests as unknown[]).map((x) => str(obj(x)?.name, x)).filter(Boolean).join("، ") : str(r.interests) },
      { label: t("guide.requests.f.meeting_point"), value: str(r.meeting_point, r.pickup) },
      {
        label: t("guide.requests.f.duration"),
        value: str(r.duration_label, r.duration) || (durationDays ? t("guide.requests.duration_days", { n: durationDays }, durationDays) : ""),
      },
    ].filter((d) => d.value);

    return {
      id: str(r.id, r.uuid),
      status,
      title: str(r.title, r.name, r.tour_title, r.subject),
      type: typeLabel ? { label: typeLabel, tone: typeTone(groupCode || typeLabel) } : null,
      client: str(client.name, r.client_name, r.customer_name),
      clientMeta,
      city: str(city?.name, city?.title, r.city_name, r.destination_name, typeof r.city === "string" ? r.city : "", typeof r.destination === "string" ? r.destination : ""),
      dates:
        flexible && (month || start)
          ? flexibleMonth(month || start)
          : monthOnly(start, end)
            ? monthLabel(start)
            : dateRange(start, end),
      travelers,
      group: groupText,
      budget,
      budgetValue,
      deadline: deadlinePill(status, deadlineAt, label),
      deadlineAt: deadlineAt ? fmt(deadlineAt, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "",
      notes: str(r.notes, r.note, r.description, r.message, r.details),
      details,
    };
  }

  const items = computed(() => {
    const open = raw.value.items.map(toItem).filter((i) => i.id);
    const sent = offersRaw.value.items.map((o) => toItem(offerAsRequest(o))).filter((i) => i.id);
    // A request the guide offered on comes from the offers list.
    return [...open.filter((i) => !sent.some((x) => x.id === i.id)), ...sent];
  });

  const countOf = (s: GuideRequestStatus) => items.value.filter((i) => i.status === s).length;

  const stats = computed<GuideRequestStats>(() => {
    const s = { ...(raw.value.stats ?? {}), ...(offersRaw.value.stats ?? {}) };
    const known = offersAvailable.value;
    const accepted = num(s.accepted, s.accepted_offers) ?? (known ? countOf("accepted") : null);
    const sent = num(s.sent, s.offers_sent, s.sent_offers) ?? (known ? countOf("offered") + countOf("accepted") + countOf("closed") : null);
    const rate = num(s.win_rate, s.acceptance_rate);
    return {
      matched: num(s.matched, s.open, s.matching) ?? countOf("open"),
      sent,
      accepted,
      winRate:
        rate != null
          ? Math.round(rate <= 1 ? rate * 100 : rate)
          : sent != null && accepted != null && sent > 0
            ? Math.round((accepted / sent) * 100)
            : null,
    };
  });

  /** One request, read from the list. */
  const find = (id: string) => items.value.find((i) => i.id === id) ?? null;

  /**
   * `GET tours/guide/requests/{id}`, for a request that isn't in the list
   * (closed, or already offered on). `null` when the API doesn't know it
   * (404, also before the endpoint is deployed) or refuses it.
   */
  async function fetchOne(id: string): Promise<GuideRequestItem | null> {
    const res = await api<unknown>(`tours/guide/requests/${encodeURIComponent(id)}`).catch(() => null);
    const root = obj(res);
    const d = obj(root && "data" in root ? root.data : res);
    if (!d) return null;
    const item = toItem(d);
    return item.id ? item : null;
  }

  async function offerTerms(id: string): Promise<GuideOfferTerms> {
    const res = await api<unknown>(`tours/guide/requests/${encodeURIComponent(id)}/offer-terms`);
    const root = obj(res);
    const d = obj(root && "data" in root ? root.data : res) ?? {};
    const list = [d.templates, d.tours].find(Array.isArray) as Raw[] | undefined;
    return {
      commission: num(d.commission_percent, d.commission, d.platform_fee_percent, d.platform_fee),
      validHours: num(d.valid_hours, d.validity_hours, d.expires_in_hours, d.offer_validity_hours),
      templates: (list ?? [])
        .map((x) => ({ id: str(x.id), title: str(x.title, x.name) }))
        .filter((x) => x.id && x.title),
    };
  }

  /** Send the offer; refreshes this list and the sidebar/dashboard badges. */
  async function sendOffer(id: string, payload: GuideOfferPayload) {
    await api(`tours/guide/requests/${encodeURIComponent(id)}/offers`, { method: "POST", body: payload });
    await Promise.all([request.refresh(), offersRequest.refresh(), refreshNuxtData(`guide-dashboard-${locale.value}`)]);
  }

  return {
    items,
    stats,
    countOf,
    find,
    fetchOne,
    /** false until `GET tours/guide/offers` exists: the sent/accepted/ended tabs say "coming soon". */
    offersAvailable,
    /** Accepted offers (for the dashboard). */
    acceptedItems: computed(() => items.value.filter((i) => i.status === "accepted")),
    offerTerms,
    sendOffer,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}
