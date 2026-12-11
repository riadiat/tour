/**
 * Client trip requests for the signed-in guide (`/guide/requests`).
 *
 * Endpoints (jawlat-offer-cycle-frontend-2026-12-10.md §2–3), bare `{ data }`:
 *   GET  tours/guide/requests?status=open|offered|accepted|expired
 *        → data[] + meta.counts { open, offered, accepted, expired }
 *   GET  tours/guide/requests/{id}   200 for any request the guide can see
 *        (open in their cities, or one they offered on): `my_offer`, `status`,
 *        `can_offer`, plus `idea`, `interests`, `service_options`,
 *        `contact_method`, `customer.first_name`.
 *   GET  tours/guide/requests/{id}/offer-terms
 *   POST tours/guide/requests/{id}/offers   (the company offer body, see
 *        GuideOfferPayload) → the full offer. 409 already_offered ·
 *        410 request_closed · 403 license_expired.
 *
 * Item fields: `reference`, `city { id, name }`, `travelers { adults,
 * children, total }`, `type { value, label }`, `date_mode`, `month`,
 * `duration_days`, `offers_count`, `status { value, label }`, `can_offer`,
 * `my_offer { id, progress, total_price }`. The customer's phone never shows
 * on a request (only on the booking, after the deposit).
 * Anything missing is left out; nothing is ever filled with sample values.
 */
import type { BadgeTone } from "~/types/company";
import type { OfferView } from "~/composables/useOfferCycle";

type Raw = Record<string, unknown>;

/**
 * open: still takes offers · offered: the guide sent one (offer `sent`) ·
 * accepted · declined: the client chose another offer (offer `declined`,
 * "لم يُختر") · expired: the request or the offer lapsed.
 */
export type GuideRequestStatus = "open" | "offered" | "accepted" | "declined" | "expired";

export type GuideRequestFilter = GuideRequestStatus;

export const GUIDE_REQUEST_TABS: GuideRequestStatus[] = ["open", "offered", "accepted", "declined", "expired"];

/**
 * The API has no `declined` request status yet: it lists "not chosen" under
 * `?status=expired` and counts it in `meta.counts.expired`. Until its counts
 * carry `declined`, both tabs read the expired list and split it by the
 * guide's offer progress.
 */
const apiStatusOf = (s: GuideRequestStatus, split: boolean): GuideRequestStatus => (split && s === "declined" ? "expired" : s);

export interface GuideRequestPill {
  label: string;
  tone: BadgeTone;
}

export interface GuideRequestItem {
  id: string;
  /** "RQ-2026-0001". */
  reference: string;
  status: GuideRequestStatus;
  /** The API's `can_offer`; falls back to "still open". */
  canOffer: boolean;
  /** Offers the request has (all providers). */
  offersCount: number | null;
  /** The guide's own offer on it, once sent. */
  myOffer: OfferView | null;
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
  /** The client's own words about the trip. */
  idea: string;
  /** Extra free-form lines (interests, language, meeting point…). */
  details: { label: string; value: string }[];
}

export interface GuideRequestStats {
  matched: number | null;
  /** From the dashboard; null when it doesn't say (shown as "—", never a false 0). */
  sent: number | null;
  accepted: number | null;
  /** 0–100 of decided offers, or null before any decision. */
  winRate: number | null;
}

export interface GuideOfferTerms {
  /** Platform commission in percent. */
  commission: number | null;
  /** How long a sent offer stays open, in hours. */
  validHours: number | null;
  /** Published tours the guide can start the offer from. */
  templates: { id: string; title: string }[];
}

/** One body for guides and companies (§2.2). */
export interface GuideOfferPayload {
  price_per_person: number;
  child_price_per_person?: number;
  duration?: string;
  stops: { time: string; title: string }[];
  included?: string[];
  excluded?: string[];
  valid_until?: string;
  free_cancellation_days?: number;
  summary?: string;
  notes?: string;
  template_id?: string;
}

const OPEN = ["open", "new", "pending", "matched", "active", "waiting", "awaiting_offers"];
const OFFERED = ["offered", "sent", "offer_sent", "submitted", "quoted"];
const ACCEPTED = ["accepted", "won", "booked", "confirmed", "approved", "paid"];
const DECLINED = ["declined", "not_chosen", "lost", "rejected"];
const CLOSED = ["closed", "expired", "ended", "cancelled", "canceled", "finished"];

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

/** The list may come as `data[]`, `data.data[]`, `data.items[]` or `data.requests[]`; tab counts in `meta.counts`. */
function listOf(res: unknown): { items: Raw[]; counts: Raw | null } {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  const counts = obj(obj(root?.meta)?.counts) ?? obj(root?.counts);
  if (Array.isArray(data)) return { items: data as Raw[], counts };
  const d = obj(data);
  if (!d) return { items: [], counts };
  const items = [d.items, d.requests, d.data].find(Array.isArray) as Raw[] | undefined;
  return { items: items ?? [], counts: counts ?? obj(obj(d.meta)?.counts) };
}

/** Group type → pill tint (women purple, family blue, school green). */
function typeTone(code: string): BadgeTone {
  if (/wom|female|lad|نسائ/.test(code)) return "purple";
  if (/famil|عائل/.test(code)) return "info";
  if (/school|edu|student|تعليم|مدرس/.test(code)) return "success";
  if (/corp|compan|business|شرك/.test(code)) return "teal";
  return "neutral";
}

/** API item → table/detail row (shared by the list and the detail page). */
function useGuideRequestMapper() {
  const { t, locale } = useI18n();
  const { sar } = useMoney();
  const { toOffer } = useOfferCycle();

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
    if (status === "declined") return { label: label || t("guide.requests.state.declined"), tone: "neutral" };
    if (status === "expired") return { label: label || t("guide.requests.state.expired"), tone: "neutral" };

    const at = deadlineAt ? new Date(deadlineAt).getTime() : NaN;
    if (Number.isNaN(at)) return { label: t("guide.requests.state.open"), tone: "teal" };
    const hours = (at - Date.now()) / 3_600_000;
    if (hours <= 0) return { label: t("guide.requests.state.expired"), tone: "neutral" };
    // The count is also the plural argument: Arabic picks ساعة/ساعتان/ساعات (i18n.config.ts).
    const plural = (key: string, n: number) => t(`guide.requests.${key}`, { n }, n);
    const left =
      hours < 1
        ? plural("left_minutes", Math.max(1, Math.round(hours * 60)))
        : hours < 24
          ? plural("left_hours", Math.max(1, Math.round(hours)))
          : hours < 48
            ? t("guide.requests.left_day")
            : plural("left_days", Math.round(hours / 24));
    return { label: left, tone: hours < 12 ? "accent" : hours < 48 ? "warning" : "neutral" };
  }

  function toItem(r: Raw): GuideRequestItem {
    const client = obj(r.client) ?? obj(r.customer) ?? obj(r.user) ?? obj(r.traveler) ?? {};
    const myOffer = toOffer(r.my_offer);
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

    const offered = r.has_offer === true || r.offered === true || !!myOffer || !!obj(r.offer);
    const deadlinePassed = deadlineAt ? new Date(deadlineAt).getTime() < Date.now() : false;

    // `status.value` is the guide's own view (open | offered | accepted | expired);
    // the offer's `progress.value` tells "not chosen" (declined) from "expired".
    let status: GuideRequestStatus = "open";
    if (ACCEPTED.includes(code)) status = "accepted";
    else if (DECLINED.includes(code) || myOffer?.progress === "declined") status = "declined";
    else if (CLOSED.includes(code)) status = "expired";
    else if (OFFERED.includes(code) || offered) status = "offered";
    else if (OPEN.includes(code) || !code) status = deadlinePassed ? "expired" : "open";
    const canOffer = bool(r.can_offer) ?? status === "open";

    // Head count: adults + children as the client entered them. `group` is the
    // request type ("فرد أو عائلة"), never the count.
    const party = obj(r.people) ?? obj(r.participants) ?? obj(r.travelers) ?? {};
    const adults = num(r.adults, r.adults_count, party.adults);
    const children = num(r.children, r.children_count, party.children);
    const travelers =
      num(r.travelers_count, r.people, r.persons, r.group_size, party.total, typeof r.travelers === "object" ? null : r.travelers, typeof r.participants === "object" ? null : r.participants) ??
      (adults != null ? adults + (children ?? 0) : null);
    const groupText = adults != null ? partyLabel(t, adults, children) : travelers != null ? plural(t, "count.people", travelers) : "";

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

    const sep = locale.value === "ar" ? "، " : ", ";
    const names = (v: unknown) =>
      Array.isArray(v) ? (v as unknown[]).map((x) => str(obj(x)?.label, obj(x)?.name, x)).filter(Boolean).join(sep) : str(obj(v)?.label, v);

    const joined = str(client.member_since, client.joined_year, client.created_at);
    const year = /^\d{4}/.test(joined) ? joined.slice(0, 4) : "";
    const clientMeta =
      str(client.subtitle, client.kind_label, r.client_note) ||
      (year ? t("guide.requests.member_since", { year }) : client.is_new === true ? t("guide.requests.new_client") : "");

    const details = [
      { label: t("guide.requests.f.language"), value: str(r.language, obj(r.language)?.name) },
      { label: t("guide.requests.f.interests"), value: names(r.interests) },
      { label: t("guide.requests.f.services"), value: names(r.service_options ?? r.services) },
      { label: t("guide.requests.f.contact_method"), value: names(r.contact_method) },
      { label: t("guide.requests.f.meeting_point"), value: str(r.meeting_point, r.pickup) },
      {
        label: t("guide.requests.f.duration"),
        value: str(r.duration_label, r.duration) || (durationDays ? t("guide.requests.duration_days", { n: durationDays }, durationDays) : ""),
      },
    ].filter((d) => d.value);

    return {
      id: str(r.id, r.uuid),
      reference: str(r.reference, r.code),
      status,
      canOffer,
      offersCount: num(r.offers_count),
      myOffer,
      title: str(r.title, r.name, r.tour_title, r.subject),
      type: typeLabel ? { label: typeLabel, tone: typeTone(groupCode || typeLabel) } : null,
      client: str(client.first_name, client.name, r.client_name, r.customer_name),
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
      // A declined row shows the API's own label for the offer ("لم يُختر").
      deadline: deadlinePill(status, deadlineAt, status === "declined" ? myOffer?.progressLabel || label : label),
      deadlineAt: deadlineAt ? fmt(deadlineAt, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "",
      notes: str(r.notes, r.note, r.description, r.message, r.details),
      idea: str(r.idea),
      details,
    };
  }

  return { toItem };
}


/** The offer figures on `GET tours/guide/dashboard` (§3.3). */
function useGuideOfferStats() {
  const { raw } = useGuideDashboard();
  return computed(() => {
    const d = (raw.value ?? {}) as Raw;
    const rate = num(d.win_rate);
    return {
      sent: num(d.offers_sent),
      accepted: num(d.offers_accepted),
      winRate: rate == null ? null : Math.round(rate),
    };
  });
}

/**
 * One tab of the guide's requests: `?status=` is sent to the API, and each
 * tab's size comes from `meta.counts`.
 */
export function useGuideRequests(tab: MaybeRefOrGetter<GuideRequestStatus> = "open") {
  const api = useApi();
  const { locale } = useI18n();
  const { toItem } = useGuideRequestMapper();
  const offerStats = useGuideOfferStats();

  // Counts survive a tab switch: the last answer that carried them is kept.
  const lastCounts = useState<Raw | null>("guide-requests-counts", () => null);
  /** The API still folds "not chosen" into `expired` (no `counts.declined`). */
  const split = computed(() => !(lastCounts.value && "declined" in lastCounts.value));
  /** Declined / expired sizes, counted from the expired list while the API can't. */
  const splitCounts = useState<Record<"declined" | "expired", number> | null>("guide-requests-split", () => null);

  const status = computed(() => toValue(tab));
  const apiStatus = computed(() => apiStatusOf(status.value, split.value));
  const request = useAsyncData(
    () => `guide-requests-${apiStatus.value}-${locale.value}`,
    () => api<unknown>("tours/guide/requests", { query: { status: apiStatus.value } })
  );

  const raw = computed(() => listOf(request.data.value));
  const mapped = computed(() => raw.value.items.map(toItem).filter((i) => i.id));
  // The expired answer holds both tabs: each keeps only its own rows.
  const items = computed(() =>
    apiStatus.value === "expired" ? mapped.value.filter((i) => i.status === status.value) : mapped.value
  );

  watch(
    () => raw.value.counts,
    (c) => {
      if (c) lastCounts.value = c;
    },
    { immediate: true }
  );

  const tally = (list: GuideRequestItem[]) => ({
    declined: list.filter((i) => i.status === "declined").length,
    expired: list.filter((i) => i.status === "expired").length,
  });
  watch(
    [apiStatus, mapped],
    () => {
      if (apiStatus.value === "expired" && request.data.value != null) splitCounts.value = tally(mapped.value);
    },
    { immediate: true }
  );
  // On another tab, fetch the expired list once to split its count.
  if (import.meta.client) {
    watch(
      () => split.value && !splitCounts.value && (num(lastCounts.value?.expired) ?? 0) > 0,
      async (need) => {
        if (!need) return;
        try {
          const res = await api<unknown>("tours/guide/requests", { query: { status: "expired" } });
          if (!splitCounts.value) splitCounts.value = tally(listOf(res).items.map(toItem).filter((i) => i.id));
        } catch {
          // No badge rather than a wrong one.
        }
      },
      { immediate: true }
    );
  }

  /** A tab's size from `meta.counts`; declined / expired come from the split while the API folds them. */
  const countOf = (s: GuideRequestStatus): number | null => {
    if (split.value && (s === "declined" || s === "expired")) {
      if (!num(lastCounts.value?.expired)) return 0;
      return splitCounts.value?.[s] ?? null;
    }
    return num(lastCounts.value?.[s]);
  };

  const stats = computed<GuideRequestStats>(() => ({
    matched: countOf("open"),
    ...offerStats.value,
  }));

  return {
    items,
    stats,
    countOf,
    /** Accepted offers (for the dashboard). */
    acceptedItems: computed(() => items.value.filter((i) => i.status === "accepted")),
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}

/** Refetch every cached tab (after an offer was sent). */
export function refreshGuideRequests() {
  useState("guide-requests-split").value = null;
  return refreshNuxtData(GUIDE_REQUEST_TABS.flatMap((s) => [`guide-requests-${s}-ar`, `guide-requests-${s}-en`]));
}

/** Single-request reads and the offer submit (detail page, offer form). */
export function useGuideRequestActions() {
  const api = useApi();
  const { toItem } = useGuideRequestMapper();
  const { toOffer } = useOfferCycle();

  /**
   * `GET tours/guide/requests/{id}`: 200 for any request the guide sees, with
   * `my_offer` once they offered. `null` on 404 (not theirs / gone).
   */
  async function fetchOne(id: string): Promise<GuideRequestItem | null> {
    let res: unknown;
    try {
      res = await api<unknown>(`tours/guide/requests/${encodeURIComponent(id)}`);
    } catch (err) {
      if (parseAuthError(err).status === 404) return null;
      throw err;
    }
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

  /**
   * Send the offer and return it as sent. Throws the API error: 409
   * `already_offered`, 410 `request_closed`, 403 `license_expired`, 422.
   * Refreshes the request tabs and the dashboard counters.
   */
  async function sendOffer(id: string, payload: GuideOfferPayload): Promise<OfferView | null> {
    const res = await api<unknown>(`tours/guide/requests/${encodeURIComponent(id)}/offers`, { method: "POST", body: payload });
    const root = obj(res);
    const offer = toOffer(root && "data" in root ? root.data : res);
    await Promise.all([refreshGuideRequests(), refreshGuideDashboard()]).catch(() => {});
    return offer;
  }

  return { fetchOne, offerTerms, sendOffer };
}
