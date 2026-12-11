import type { BadgeTone, CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * The company's own tours and experiences (`/company/tours`).
 *
 *   GET network/tour-operator 🔒 — the tours the company created (backend
 *   reply §7). The item fields aren't documented, so they're read defensively
 *   (BACKEND_REQUESTS.md #24); a missing field shows "—".
 */
export type ListingStatus = "published" | "pending" | "draft" | "paused";
export type TourFilter = ListingStatus | "all";
export type ListingType = "tour" | "trip" | "experience";

export interface CompanyTourRow {
  id: string;
  title: string;
  city: string;
  image: string;
  type: ListingType;
  typeLabel: string;
  duration: string;
  price: number | null;
  upcoming: number | null;
  rating: number | null;
  occupancy: number | null;
  status: ListingStatus;
  statusLabel: string;
}

const PENDING = ["pending", "review", "in_review", "under_review", "submitted", "waiting"];
const DRAFT = ["draft", "incomplete"];
const PAUSED = ["paused", "inactive", "suspended", "stopped", "disabled", "rejected", "unpublished", "hidden"];

export const LISTING_STATUS_TONES: Record<ListingStatus, BadgeTone> = {
  published: "success",
  pending: "accent",
  draft: "neutral",
  paused: "danger",
};

export function useCompanyTours() {
  const { t, locale } = useI18n();
  const { number } = useMoney();
  const list = useCompanyList("tours", "network/tour-operator", ["tours"]);

  const filter = ref<TourFilter>("all");
  const search = ref("");

  function toRow(x: RawRecord): CompanyTourRow {
    const city = rawObj(x.city) ?? rawObj(x.region) ?? {};
    const [statusCode, statusLabel] = rawCode(x.status);
    let status: ListingStatus = "published";
    if (x.is_published === false || x.is_active === false) status = "paused";
    if (PENDING.includes(statusCode)) status = "pending";
    else if (DRAFT.includes(statusCode)) status = "draft";
    else if (PAUSED.includes(statusCode)) status = "paused";

    const [typeCode, typeLabel] = rawCode(x.kind ?? x.listing_type ?? x.type);
    const days = rawNum(x.duration_days, x.days);
    const type: ListingType = typeCode.includes("exp") ? "experience" : typeCode.includes("trip") || (days ?? 0) > 1 ? "trip" : "tour";

    const hours = rawNum(x.duration_hours, x.hours);
    const duration =
      rawStr(x.duration_label, typeof x.duration === "string" ? x.duration : "") ||
      (days && days > 1 ? plural(t, "company.tours.days", days) : hours ? plural(t, "company.tours.hours", hours) : "");

    const image = rawObj(x.image) ?? rawObj(x.main_image) ?? rawObj(x.cover);
    const images = Array.isArray(x.images) ? x.images : [];
    const first = rawObj(images[0]);

    return {
      id: rawStr(x.id, x.uuid),
      title: rawText(x.title ?? x.name, locale.value),
      city: rawText(city.name, locale.value) || rawStr(x.city_name, typeof x.city === "string" ? x.city : ""),
      image: rawStr(
        typeof x.image === "string" ? x.image : "",
        image?.url,
        image?.original,
        x.image_url,
        x.cover_url,
        typeof images[0] === "string" ? images[0] : "",
        first?.url
      ),
      type,
      typeLabel: typeLabel || t(`company.tours.types.${type}`),
      duration,
      price: rawNum(x.price_per_person, x.price, x.adult_price, x.price_from),
      upcoming: rawNum(x.upcoming_bookings, x.upcoming_bookings_count, x.bookings_count),
      rating: rawNum(x.rating, x.average_rating, x.rating_avg),
      occupancy: rawNum(x.occupancy_rate, x.occupancy),
      status,
      statusLabel: statusLabel || t(`company.tours.status.${status}`),
    };
  }

  const rows = computed(() => list.items.value.map(toRow).filter((r) => r.id && r.title));

  const countOf = (s: ListingStatus) => rows.value.filter((r) => r.status === s).length;

  const filtered = computed(() => {
    const q = search.value.trim().toLowerCase();
    return rows.value.filter(
      (r) =>
        (filter.value === "all" || r.status === filter.value) &&
        (!q || r.title.toLowerCase().includes(q) || r.city.toLowerCase().includes(q))
    );
  });

  const { visible, pager } = useCompanyPager(filtered, list);

  const stats = computed<CompanyStat[]>(() => {
    const s = list.stats.value ?? {};
    const occ = rows.value.map((r) => r.occupancy).filter((n): n is number => n != null);
    const occupancy = rawNum(s.occupancy_rate, s.avg_occupancy) ?? (occ.length ? occ.reduce((a, b) => a + b, 0) / occ.length : null);
    const tile = (key: string, value: number | null, tone: CompanyStat["tone"]): CompanyStat => ({
      key,
      value: value == null ? "—" : number(value),
      caption: t(`company.tours.stats.${key}`),
      tone,
    });
    return [
      tile("published", rawNum(s.published) ?? countOf("published"), "success"),
      tile("pending", rawNum(s.pending) ?? countOf("pending"), "accent"),
      tile("draft", rawNum(s.drafts, s.draft) ?? countOf("draft"), "default"),
      {
        key: "occupancy",
        value: occupancy == null ? "—" : `${Math.round(occupancy)}%`,
        caption: t("company.tours.stats.occupancy"),
        tone: "info",
      },
    ];
  });

  return { ...list, rows, visible, pager, stats, filter, search, countOf, total: computed(() => rows.value.length) };
}
