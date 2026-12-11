import type { BadgeTone, RequestStatus } from "~/types/company";
import type { RawRecord } from "~/utils/raw";
import type { CompanyOfferItem } from "~/composables/useCompanyOffers";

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
  /** "3 أشخاص" / "2 بالغين · 1 طفل". */
  people: string;
  /** Head count for the offer's group total; null when unknown. */
  travelers: number | null;
  adults: number | null;
  children: number | null;
  dates: string;
  datesFlexible: boolean;
  durationDays: number | null;
  budget: string;
  /** Countdown / state pill for the deadline column. */
  deadline: CompanyRequestPill;
  /** Full deadline in Riyadh time ("الجمعة 11 ديسمبر، 5:33 ص"). */
  deadlineAt: string;
  canOffer: boolean;
  offersCount: number | null;
  notes: string;
  idea: string;
  interests: string;
  services: string;
  /** Preferred contact method (never the customer's name or number). */
  contactMethod: string;
  /** The company's own offer on this request, or null. */
  myOffer: CompanyOfferItem | null;
}

/**
 * Body of POST company/requests/{id}/offers (company-cycle doc §3.4): the
 * same body as the guide's offer.
 */
export interface CompanyOfferPayload {
  price_per_person: number;
  child_price?: number;
  duration?: string;
  program: { time?: string; title: string }[];
  included?: string[];
  excluded?: string[];
  free_cancellation_days?: number;
  valid_until?: string;
  notes?: string;
}

const STATUSES: RequestStatus[] = ["open", "offered", "accepted", "expired"];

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

/**
 * Customer trip requests visible to the company (company-cycle doc §3):
 * open requests in the company's city, its destination cities, or with no
 * city — the guide's rule. A request it offered on stays in its tab.
 *
 *   GET company/requests?status=open|offered|accepted|expired&city_id=&q=&per_page=
 *     data[] { id, reference, destination, type, people, date_from, date_to,
 *       budget, services[], notes, deadline, city { id, name },
 *       travelers { adults, children, total }, dates_flexible, duration_days,
 *       offers_count, status { value, label }, can_offer, my_offer }
 *     meta.counts { open, offered, accepted, expired } (same city / q filters)
 *   GET company/requests/{id} → the same + idea, interests[],
 *     service_options[], contact_method. Works after offering too; 404 for a
 *     request in another city, or a closed one the company didn't offer on.
 *   POST company/requests/{id}/offers → see CompanyOfferPayload.
 */
export function useCompanyRequests() {
  const { t, locale } = useI18n();
  const { toOffer, party, dateRange, money, strings } = useCompanyOfferParser();

  const filter = ref<RequestStatus>("open");
  const cityId = ref("");
  const search = ref("");
  const q = useDebouncedSearch(search);

  const list = useCompanyList("requests", "company/requests", ["requests"], () => ({
    status: filter.value,
    city_id: cityId.value || undefined,
    q: q.value || undefined,
    per_page: "20",
  }));

  const fmt = (value: string, options: Intl.DateTimeFormatOptions) => formatDisplayDate(value, locale.value, options);

  function deadlinePill(status: RequestStatus, at: string, label: string): CompanyRequestPill {
    if (status === "offered") return { label: label || t("company.requests.state.offered"), tone: "info" };
    if (status === "accepted") return { label: label || t("company.requests.state.accepted"), tone: "success" };
    if (status === "expired") return { label: label || t("company.requests.state.expired"), tone: "neutral" };
    const time = at ? new Date(at).getTime() : NaN;
    if (Number.isNaN(time)) return { label: label || t("company.requests.state.open"), tone: "teal" };
    const hours = (time - Date.now()) / 3_600_000;
    if (hours <= 0) return { label: t("company.requests.state.expired"), tone: "neutral" };
    // The count is also the plural argument: Arabic picks ساعة/ساعتان/ساعات (i18n.config.ts).
    const plural = (key: string, n: number) => t(`company.requests.${key}`, { n }, n);
    const left =
      hours < 1
        ? plural("left_minutes", Math.max(1, Math.round(hours * 60)))
        : hours < 24
          ? plural("left_hours", Math.max(1, Math.round(hours)))
          : plural("left_days", Math.round(hours / 24));
    return { label: left, tone: hours < 12 ? "accent" : hours < 48 ? "warning" : "neutral" };
  }

  function toItem(r: RawRecord): CompanyRequestItem {
    const sep = locale.value === "ar" ? "، " : ", ";
    const [code, statusLabel] = rawCode(r.status);
    const [typeCode, typeLabel] = rawCode(r.type);
    const deadlineRaw = rawStr(r.deadline, r.offers_deadline, r.expires_at);
    const myOfferRaw = rawObj(r.my_offer);
    const myOffer = myOfferRaw ? toOffer(myOfferRaw) : null;

    let status: RequestStatus = STATUSES.includes(code as RequestStatus) ? (code as RequestStatus) : "open";
    if (!code && myOffer) status = myOffer.progress.value === "sent" ? "offered" : myOffer.progress.value === "accepted" ? "accepted" : "expired";

    // `travelers { adults, children, total }`; `people` stays a number.
    const who = party(r.travelers, r.people);
    const t2 = rawObj(r.travelers) ?? {};

    const budget = rawObj(r.budget) ?? {};
    const currency = rawStr(budget.currency, r.currency);
    const min = rawNum(budget.min, budget.from, r.budget_min);
    const max = rawNum(budget.max, budget.to, r.budget_max);
    const amount = rawNum(typeof r.budget === "object" ? null : r.budget);
    const budgetText =
      min != null && max != null && min !== max
        ? `${money(min, currency)} – ${money(max, currency)}`
        : money(min ?? max ?? amount, currency);

    const city = rawObj(r.city);
    const canOffer = bool(r.can_offer);
    const flexible = bool(r.dates_flexible) ?? false;
    let dates = dateRange(rawStr(r.date_from, r.start_date), rawStr(r.date_to, r.end_date));
    if (dates && flexible) dates = `${dates} (${t("company.requests.flexible_dates")})`;
    else if (!dates && flexible) dates = t("company.requests.flexible_dates");

    // Detail: `service_options [{ value, label }]` names `services` codes.
    const services = strings(r.service_options).length ? strings(r.service_options) : strings(r.services);

    return {
      id: rawStr(r.id),
      reference: rawStr(r.reference, r.code, r.request_number) || rawStr(r.id),
      status,
      destination:
        rawText(city?.name, locale.value) ||
        rawStr(typeof r.destination === "string" ? r.destination : "") ||
        t("company.requests.any_destination"),
      type: typeLabel || typeCode ? { label: typeLabel || typeCode, tone: typeTone(typeCode || typeLabel) } : null,
      people: who.text,
      travelers: who.total,
      adults: rawNum(t2.adults),
      children: rawNum(t2.children),
      dates,
      datesFlexible: flexible,
      durationDays: rawNum(r.duration_days),
      budget: budgetText,
      deadline: deadlinePill(status, deadlineRaw, status === "open" ? "" : statusLabel),
      deadlineAt: deadlineRaw
        ? fmt(deadlineRaw, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })
        : "",
      canOffer: canOffer ?? (status === "open" && !myOffer),
      offersCount: rawNum(r.offers_count),
      notes: rawStr(r.notes),
      idea: rawStr(r.idea),
      interests: Array.isArray(r.interests) ? strings(r.interests).join(sep) : rawStr(r.interests),
      services: services.join(sep),
      contactMethod: rawCode(r.contact_method)[1],
      myOffer,
    };
  }

  const requests = computed(() => list.items.value.map(toItem).filter((r) => r.id));
  const { visible, pager } = useCompanyPager(requests, list);

  /** Tab badges from `meta.counts` (they follow the city / search filters). */
  const counts = computed(
    () => Object.fromEntries(STATUSES.map((s) => [s, rawNum(list.stats.value?.[s])])) as Record<RequestStatus, number | null>
  );

  const find = (id: string) => requests.value.find((r) => r.id === id) ?? null;

  const api = useApi();

  /** GET company/requests/{id}; null when the API doesn't return it. Throws nothing. */
  async function fetchOne(id: string): Promise<{ item: CompanyRequestItem | null; status?: number }> {
    try {
      const res = await api<unknown>(`company/requests/${encodeURIComponent(id)}`);
      const d = rawObj(rawObj(res)?.data) ?? rawObj(res);
      const item = d ? toItem(d) : null;
      return { item: item?.id ? item : null };
    } catch (e) {
      return { item: null, status: parseAuthError(e).status };
    }
  }

  /** POST the offer and return it as shown; refreshes the lists and dashboard badges. Throws the API error. */
  async function sendOffer(id: string, payload: CompanyOfferPayload): Promise<CompanyOfferItem | null> {
    const res = await api<unknown>(`company/requests/${encodeURIComponent(id)}/offers`, { method: "POST", body: payload });
    clearNuxtData((key) => key.startsWith("company-requests-") || key.startsWith("company-offers-"));
    // Refetch the mounted list too (offers_count / can_offer), not just drop its cache.
    await Promise.all([refreshNuxtData(`company-dashboard-${locale.value}`), list.refresh()]).catch(() => {});
    const d = rawObj(rawObj(res)?.data) ?? rawObj(res);
    return d && rawStr(d.id) ? toOffer(d) : null;
  }

  return {
    ...list,
    requests,
    visible,
    pager,
    counts,
    filter,
    cityId,
    search,
    find,
    fetchOne,
    sendOffer,
    toItem,
    loaded: computed(() => list.raw.value != null),
  };
}
