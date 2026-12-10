import type { BadgeTone, RequestStatus } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/** Filter tabs: every request status plus `all`. */
export type RequestFilter = RequestStatus | "all";

export interface CompanyRequestPill {
  label: string;
  tone: BadgeTone;
}

/** One customer request as the company dashboard shows it. */
export interface CompanyRequestItem {
  id: string;
  /** "RQ-2026-0001". */
  reference: string;
  status: RequestStatus;
  destination: string;
  type: CompanyRequestPill | null;
  /** "2 أشخاص" / "2 بالغين · 1 طفل". */
  people: string;
  /** Head count for the offer's group total; null when unknown. */
  travelers: number | null;
  dates: string;
  budget: string;
  /** Countdown / state pill for the deadline column. */
  deadline: CompanyRequestPill;
  /** Full deadline in Riyadh time ("الجمعة 11 ديسمبر، 5:33 ص"). */
  deadlineAt: string;
  /** `can_offer` when the API sends it, else "still open". */
  canOffer: boolean;
  offersCount: number | null;
  notes: string;
  idea: string;
  interests: string;
  services: string;
}

/** Fields of POST company/requests/{id}/offers (the guide offer's names + the company extras). */
export interface CompanyOfferPayload {
  price_per_person: number;
  child_price_per_person?: number;
  duration?: string;
  stops: { time: string; title: string }[];
  included?: string[];
  excluded?: string[];
  free_cancellation_days?: number;
  valid_until?: string;
  notes?: string;
}

const OFFERED = ["offered", "sent", "offer_sent", "submitted", "quoted"];
const ACCEPTED = ["accepted", "won", "booked", "confirmed", "approved", "paid"];
const CLOSED = ["closed", "expired", "ended", "lost", "rejected", "declined", "cancelled", "canceled", "finished"];

function bool(v: unknown): boolean | null {
  if (typeof v === "boolean") return v;
  if (v === 1 || v === "1" || v === "true") return true;
  if (v === 0 || v === "0" || v === "false") return false;
  return null;
}

/** Group type → pill tint, as on the guide's requests table. */
function typeTone(code: string): BadgeTone {
  if (/wom|female|lad|نسائ/.test(code)) return "purple";
  if (/famil|عائل/.test(code)) return "info";
  if (/school|edu|student|تعليم|مدرس/.test(code)) return "success";
  if (/corp|compan|business|شرك/.test(code)) return "teal";
  return "neutral";
}

const names = (v: unknown, sep: string) =>
  (Array.isArray(v) ? v : [])
    .map((x) => rawStr(rawObj(x)?.label, rawObj(x)?.name, rawObj(x)?.title, x))
    .filter(Boolean)
    .join(sep);

/**
 * Customer trip requests open to the company (`/company/requests`).
 *
 *   GET  company/requests        → data[] { id, reference, destination,
 *        type { value, label }, people, date_from, date_to,
 *        budget { min, max, currency }, services[], notes, deadline }
 *   GET  company/requests/{id}   → the same plus `idea`, `interests`
 *   POST company/requests/{id}/offers (body not documented yet: the guide
 *        offer's field names are sent, see CompanyOfferPayload)
 *
 * Read defensively for fields the backend plans to add: `people` as
 * `{ adults, children, total }`, `city`, `offers_count`, `my_offer`,
 * `can_offer`, `status`.
 */
export function useCompanyRequests() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const request = useAsyncData(
    () => `company-requests-${locale.value}`,
    () => api<unknown>("company/requests"),
    { watch: [locale] }
  );

  const filter = ref<RequestFilter>("all");
  const search = ref("");

  const fmt = (value: string, options: Intl.DateTimeFormatOptions) => formatDisplayDate(value, locale.value, options);

  /** "11 – 14 ديسمبر 2026" / "11 ديسمبر 2026". */
  function dateRange(from: string, to: string): string {
    if (!from) return "";
    return formatDisplayDateRange(from, to, locale.value, { day: "numeric", month: "long", year: "numeric" });
  }

  function money(n: number, currency: string) {
    return !currency || currency.toUpperCase() === "SAR" ? sar(n) : formatMoney(n, currency);
  }

  function deadlinePill(status: RequestStatus, at: string, label: string): CompanyRequestPill {
    if (status === "offered") return { label: t("company.requests.state.offered"), tone: "success" };
    if (status === "accepted") return { label: t("company.requests.state.accepted"), tone: "success" };
    if (status === "closed") return { label: label || t("company.requests.state.closed"), tone: "neutral" };
    const time = at ? new Date(at).getTime() : NaN;
    if (Number.isNaN(time)) return { label: t("company.requests.state.open"), tone: "teal" };
    const hours = (time - Date.now()) / 3_600_000;
    if (hours <= 0) return { label: t("company.requests.state.closed"), tone: "neutral" };
    const left =
      hours < 24
        ? t("company.requests.left_hours", { n: Math.max(1, Math.round(hours)) })
        : t("company.requests.left_days", { n: Math.round(hours / 24) });
    return { label: left, tone: hours < 12 ? "accent" : hours < 48 ? "warning" : "neutral" };
  }

  function toItem(r: RawRecord): CompanyRequestItem {
    const sep = locale.value === "ar" ? "، " : ", ";
    const [code, statusLabel] = rawCode(r.status);
    const [typeCode, typeLabel] = rawCode(r.type);
    const deadlineRaw = rawStr(r.deadline, r.offers_deadline, r.expires_at);
    const myOffer = rawObj(r.my_offer);
    const deadlinePassed = deadlineRaw ? new Date(deadlineRaw).getTime() < Date.now() : false;

    let status: RequestStatus = "new";
    if (ACCEPTED.includes(code)) status = "accepted";
    else if (CLOSED.includes(code)) status = "closed";
    else if (OFFERED.includes(code) || myOffer) status = "offered";
    else if (deadlinePassed) status = "closed";

    // `people`: a number today, `{ adults, children, total }` later.
    const party = rawObj(r.people) ?? {};
    const adults = rawNum(party.adults, r.adults);
    const children = rawNum(party.children, r.children);
    const travelers = rawNum(typeof r.people === "object" ? null : r.people, party.total) ?? (adults != null ? adults + (children ?? 0) : null);
    const people =
      adults != null && children
        ? t("company.requests.party", { adults, children })
        : travelers != null
          ? t("company.requests.people", { count: travelers }, travelers)
          : "";

    const budget = rawObj(r.budget) ?? {};
    const currency = rawStr(budget.currency, r.currency);
    const min = rawNum(budget.min, budget.from, r.budget_min);
    const max = rawNum(budget.max, budget.to, r.budget_max);
    const amount = rawNum(typeof r.budget === "object" ? null : r.budget);
    const budgetText =
      min != null && max != null && min !== max
        ? `${money(min, currency)} – ${money(max, currency)}`
        : (min ?? max ?? amount) != null
          ? money((min ?? max ?? amount)!, currency)
          : "";

    const city = rawObj(r.city) ?? rawObj(r.destination);
    const canOffer = bool(r.can_offer);

    return {
      id: rawStr(r.id),
      reference: rawStr(r.reference, r.code, r.request_number) || rawStr(r.id),
      status,
      destination:
        rawText(city?.name, locale.value) ||
        rawStr(typeof r.destination === "string" ? r.destination : "", typeof r.city === "string" ? r.city : "") ||
        t("company.requests.any_destination"),
      type: typeLabel || typeCode ? { label: typeLabel || typeCode, tone: typeTone(typeCode || typeLabel) } : null,
      people,
      travelers,
      dates: dateRange(rawStr(r.date_from, r.start_date), rawStr(r.date_to, r.end_date)),
      budget: budgetText,
      deadline: deadlinePill(status, deadlineRaw, statusLabel),
      deadlineAt: deadlineRaw
        ? fmt(deadlineRaw, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })
        : "",
      canOffer: canOffer ?? status === "new",
      offersCount: rawNum(r.offers_count),
      notes: rawStr(r.notes),
      idea: rawStr(r.idea),
      interests: Array.isArray(r.interests) ? names(r.interests, sep) : rawStr(r.interests),
      services: names(r.services, sep),
    };
  }

  const requests = computed(() => rawList(request.data.value, "requests").items.map(toItem).filter((r) => r.id));

  const countOf = (status: RequestStatus) => requests.value.filter((r) => r.status === status).length;

  const visible = computed(() => {
    const q = search.value.trim().toLowerCase();
    return requests.value.filter(
      (r) =>
        (filter.value === "all" || r.status === filter.value) &&
        (!q || r.reference.toLowerCase().includes(q) || r.destination.toLowerCase().includes(q))
    );
  });

  const find = (id: string) => requests.value.find((r) => r.id === id) ?? null;

  /** GET company/requests/{id}; null when the API doesn't return it. */
  async function fetchOne(id: string): Promise<CompanyRequestItem | null> {
    const res = await api<unknown>(`company/requests/${encodeURIComponent(id)}`).catch(() => null);
    const d = rawObj(rawObj(res)?.data) ?? rawObj(res);
    if (!d) return null;
    const item = toItem(d);
    return item.id ? item : null;
  }

  /** POST the offer; refreshes this list and the dashboard badges. Throws the API error. */
  async function sendOffer(id: string, payload: CompanyOfferPayload) {
    await api(`company/requests/${encodeURIComponent(id)}/offers`, { method: "POST", body: payload });
    await Promise.all([request.refresh(), refreshNuxtData(`company-dashboard-${locale.value}`)]).catch(() => {});
  }

  return {
    requests,
    visible,
    filter,
    search,
    countOf,
    find,
    fetchOne,
    sendOffer,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}
