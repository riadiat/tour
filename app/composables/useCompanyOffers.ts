import type { BadgeTone } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * The company's offers (company-cycle doc §3.4 / §3.6).
 *
 *   GET company/offers?status=sent|accepted|declined|expired&per_page= 🔒
 *     data[]: the offer object + `request { id, reference, destination, city,
 *     type, travelers, date_from, date_to }`, newest first;
 *     meta.counts { sent, accepted, declined, expired }
 *
 * The offer object is the one the customer sees in "compare offers"; it is
 * also `my_offer` on a request and the 201 body of POST …/offers:
 *   { id, status, progress { value: sent|accepted|declined|expired, label },
 *     provider, price_per_person, child_price_per_person, total_price,
 *     currency, accommodation | duration, program[] | program_stops[],
 *     included[], excluded[], free_cancellation_days, notes, valid_until,
 *     created_at }
 */
export type OfferProgress = "sent" | "accepted" | "declined" | "expired";
export type OfferFilter = OfferProgress | "all";

export interface CompanyOfferRequest {
  id: string;
  reference: string;
  destination: string;
  type: string;
  travelers: string;
  dates: string;
}

export interface CompanyOfferItem {
  id: string;
  progress: { value: OfferProgress; label: string; tone: BadgeTone };
  price: string;
  childPrice: string;
  total: string;
  duration: string;
  /** "09:00 قصر المصمك" per stop. */
  program: string[];
  included: string[];
  excluded: string[];
  freeCancellationDays: number | null;
  notes: string;
  validUntil: string;
  createdAt: string;
  request: CompanyOfferRequest | null;
}

const PROGRESS: OfferProgress[] = ["sent", "accepted", "declined", "expired"];
const PROGRESS_TONE: Record<OfferProgress, BadgeTone> = {
  sent: "info",
  accepted: "success",
  declined: "danger",
  expired: "neutral",
};

/** Turns API offer / request fragments into display rows. Shared with useCompanyRequests. */
export function useCompanyOfferParser() {
  const { t, locale } = useI18n();
  const { sar } = useMoney();

  const money = (n: number | null, currency: string) =>
    n == null ? "" : !currency || currency.toUpperCase() === "SAR" ? sar(n) : formatMoney(n, currency);

  const day = (v: string) =>
    v ? formatDisplayDate(v, locale.value, { day: "numeric", month: "long", year: "numeric" }) : "";

  function dateRange(from: string, to: string): string {
    if (!from) return "";
    return formatDisplayDateRange(from, to, locale.value, { day: "numeric", month: "long", year: "numeric" });
  }

  /** `{ adults, children, total }` (or a bare number) → "2 بالغين · 1 طفل" / "3 أشخاص". */
  function party(v: unknown, fallback?: unknown): { text: string; total: number | null } {
    const o = rawObj(v) ?? {};
    const adults = rawNum(o.adults);
    const children = rawNum(o.children);
    const total = rawNum(o.total, typeof v === "object" ? null : v, fallback) ?? (adults != null ? adults + (children ?? 0) : null);
    const text =
      adults != null && children ? partyLabel(t, adults, children) : total != null ? plural(t, "count.people", total) : "";
    return { text, total };
  }

  const strings = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .map((x) => rawStr(rawObj(x)?.label, rawObj(x)?.name, rawObj(x)?.title, x))
      .filter(Boolean);

  function program(o: RawRecord): string[] {
    const stops = Array.isArray(o.program_stops) ? o.program_stops : null;
    if (stops?.length) {
      return stops
        .map((s) => rawObj(s))
        .filter((s): s is RawRecord => !!s)
        .map((s) => [rawStr(s.time), rawStr(s.title)].filter(Boolean).join(" "))
        .filter(Boolean);
    }
    return (Array.isArray(o.program) ? o.program : [])
      .map((s) => (rawObj(s) ? [rawStr(rawObj(s)!.time), rawStr(rawObj(s)!.title)].filter(Boolean).join(" ") : rawStr(s)))
      .filter(Boolean);
  }

  function toRequest(r: RawRecord | null): CompanyOfferRequest | null {
    if (!r) return null;
    const city = rawObj(r.city);
    return {
      id: rawStr(r.id),
      reference: rawStr(r.reference, r.code) || rawStr(r.id),
      destination: rawText(city?.name, locale.value) || rawStr(typeof r.destination === "string" ? r.destination : ""),
      type: rawCode(r.type)[1] || rawCode(r.type)[0],
      travelers: party(r.travelers, r.people).text,
      dates: dateRange(rawStr(r.date_from), rawStr(r.date_to)),
    };
  }

  function toOffer(o: RawRecord): CompanyOfferItem {
    // The API's own `progress` (else `status`) value and label, never one of ours.
    const progress = rawCode(o.progress);
    const [code, label] = PROGRESS.includes(progress[0] as OfferProgress) ? progress : rawCode(o.status);
    const value = (PROGRESS.includes(code as OfferProgress) ? code : "sent") as OfferProgress;
    const currency = rawStr(o.currency);
    return {
      id: rawStr(o.id),
      progress: { value, label: label || t(`company.offers.progress.${value}`), tone: PROGRESS_TONE[value] },
      price: money(rawNum(o.price_per_person, o.price), currency),
      childPrice: money(rawNum(o.child_price_per_person, o.child_price), currency),
      total: money(rawNum(o.total_price, o.total), currency),
      duration: rawCode(o.duration)[1] || rawStr(o.duration, o.accommodation),
      program: program(o),
      included: strings(o.included),
      excluded: strings(o.excluded),
      freeCancellationDays: rawNum(o.free_cancellation_days),
      notes: rawStr(o.notes, o.summary),
      validUntil: day(rawStr(o.valid_until)),
      createdAt: day(rawStr(o.created_at)),
      request: toRequest(rawObj(o.request)),
    };
  }

  return { toOffer, toRequest, party, dateRange, money, strings };
}

/**
 * «عروضي»: every offer the provider sent, by progress — `/company/offers`
 * (GET company/offers) or `/guide/offers` (GET tours/guide/offers, offer
 * cycle 2026-12-10 §3.2). Both return the same offer + `request` items; the
 * guide's `meta` also carries `offers_sent`, `offers_accepted`, `win_rate`.
 */
export function useCompanyOffers(scope: "company" | "guide" = "company") {
  const { toOffer } = useCompanyOfferParser();

  const filter = ref<OfferFilter>("all");
  const guide = scope === "guide";
  const list = useCompanyList(guide ? "guide-offers" : "offers", guide ? "tours/guide/offers" : "company/offers", ["offers"], () => ({
    status: filter.value === "all" ? undefined : filter.value,
    per_page: "20",
  }));

  const rows = computed(() => list.items.value.map(toOffer).filter((o) => o.id));
  const { visible, pager } = useCompanyPager(rows, list);

  /** `meta.counts` per tab; `all` is their sum. */
  const counts = computed(() => {
    const c = list.stats.value ?? {};
    const out = Object.fromEntries(PROGRESS.map((p) => [p, rawNum(c[p]) ?? 0])) as Record<OfferProgress, number>;
    return { ...out, all: PROGRESS.reduce((n, p) => n + out[p], 0) };
  });

  /** `meta.offers_sent` / `offers_accepted` / `win_rate` (null before any decision). */
  const summary = computed(() => {
    const root = rawObj(list.raw.value);
    const m = rawObj(root?.meta) ?? rawObj(rawObj(root?.data)?.meta) ?? {};
    const sent = rawNum(m.offers_sent);
    return sent == null ? null : { sent, accepted: rawNum(m.offers_accepted) ?? 0, winRate: rawNum(m.win_rate) };
  });

  return { ...list, rows, visible, pager, filter, counts, summary };
}
