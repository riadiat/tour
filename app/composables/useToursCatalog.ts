/**
 * Static catalog powering the "/tours" (مواعيد الجولات) listing page.
 *
 * There is no live endpoint for the schedule yet, so this mirrors the project's
 * convention of shipping localized sample content (see `HomeTours`): the shape
 * is API-ready, so swapping in a `useAsyncData` fetch later is a drop-in change.
 * All user-facing strings are i18n keys resolved by the components via `t()`;
 * this layer only owns the data, the filter config, and pure filter/sort logic.
 */

export type FilterGroupKey =
  | "type"
  | "budget"
  | "location"
  | "provider"
  | "duration"
  | "attendance";

export interface FilterOption {
  value: string;
  /** i18n key for the option label. */
  labelKey: string;
  count: number;
}

export interface FilterGroup {
  key: FilterGroupKey;
  /** i18n key for the section title. */
  titleKey: string;
  options: FilterOption[];
}

export interface MonthTab {
  value: string;
  labelKey: string;
  count: number;
}

export interface SortOption {
  value: string;
  labelKey: string;
}

/** One tour date. Textual fields live in i18n under `tours.samples.<id>`. */
export interface CatalogTour {
  id: string;
  image: string;
  /** ISO date of the tour, formatted for display per active locale. */
  date: string;
  priceFrom: number;
  /** Month bucket, matches a `MonthTab.value`. */
  month: string;
  type: string;
  budget: string;
  location: string;
  provider: string;
  duration: string;
  attendance: "inperson" | "online";
}

/** Selected filter values, keyed by group. Empty array ⇒ "all" for that group. */
export type ToursSelection = Record<FilterGroupKey, string[]>;

/** One removable pill in the active-filters summary. */
export interface ActiveChip {
  group: FilterGroupKey;
  value: string;
  label: string;
}

export function emptySelection(): ToursSelection {
  return {
    type: [],
    budget: [],
    location: [],
    provider: [],
    duration: [],
    attendance: [],
  };
}

export const SORT_OPTIONS: SortOption[] = [
  { value: "newest", labelKey: "tours.sort.newest" },
  { value: "oldest", labelKey: "tours.sort.oldest" },
  { value: "price_low", labelKey: "tours.sort.price_low" },
  { value: "price_high", labelKey: "tours.sort.price_high" },
];

export const MONTH_TABS: MonthTab[] = [
  { value: "all", labelKey: "tours.all_dates", count: 80 },
  { value: "apr27", labelKey: "tours.months.apr27", count: 9 },
  { value: "mar27", labelKey: "tours.months.mar27", count: 15 },
  { value: "feb27", labelKey: "tours.months.feb27", count: 21 },
  { value: "jan27", labelKey: "tours.months.jan27", count: 18 },
  { value: "dec26", labelKey: "tours.months.dec26", count: 12 },
];

export const FILTER_GROUPS: FilterGroup[] = [
  {
    key: "type",
    titleKey: "tours.groups.type",
    options: [
      { value: "heritage", labelKey: "tours.options.type.heritage", count: 18 },
      { value: "business", labelKey: "tours.options.type.business", count: 14 },
      { value: "nature", labelKey: "tours.options.type.nature", count: 12 },
      { value: "culture", labelKey: "tours.options.type.culture", count: 10 },
      { value: "religious", labelKey: "tours.options.type.religious", count: 8 },
      { value: "food", labelKey: "tours.options.type.food", count: 7 },
      { value: "shopping", labelKey: "tours.options.type.shopping", count: 6 },
      { value: "wellness", labelKey: "tours.options.type.wellness", count: 5 },
    ],
  },
  {
    key: "budget",
    titleKey: "tours.groups.budget",
    options: [
      { value: "lt500", labelKey: "tours.options.budget.lt500", count: 22 },
      { value: "b500_1500", labelKey: "tours.options.budget.b500_1500", count: 26 },
      { value: "b1500_3000", labelKey: "tours.options.budget.b1500_3000", count: 18 },
      { value: "gt3000", labelKey: "tours.options.budget.gt3000", count: 14 },
    ],
  },
  {
    key: "location",
    titleKey: "tours.groups.location",
    options: [
      { value: "sa", labelKey: "tours.options.location.sa", count: 30 },
      { value: "eg", labelKey: "tours.options.location.eg", count: 8 },
      { value: "ae", labelKey: "tours.options.location.ae", count: 6 },
      { value: "kw", labelKey: "tours.options.location.kw", count: 5 },
      { value: "jo", labelKey: "tours.options.location.jo", count: 4 },
      { value: "bh", labelKey: "tours.options.location.bh", count: 4 },
      { value: "qa", labelKey: "tours.options.location.qa", count: 4 },
      { value: "om", labelKey: "tours.options.location.om", count: 3 },
      { value: "iq", labelKey: "tours.options.location.iq", count: 3 },
      { value: "sy", labelKey: "tours.options.location.sy", count: 2 },
      { value: "fr", labelKey: "tours.options.location.fr", count: 3 },
      { value: "gb", labelKey: "tours.options.location.gb", count: 4 },
      { value: "it", labelKey: "tours.options.location.it", count: 4 },
    ],
  },
  {
    key: "provider",
    titleKey: "tours.groups.provider",
    options: [
      { value: "company", labelKey: "tours.options.provider.company", count: 46 },
      { value: "guide", labelKey: "tours.options.provider.guide", count: 34 },
    ],
  },
  {
    key: "duration",
    titleKey: "tours.groups.duration",
    options: [
      { value: "half", labelKey: "tours.options.duration.half", count: 20 },
      { value: "one", labelKey: "tours.options.duration.one", count: 28 },
      { value: "multi", labelKey: "tours.options.duration.multi", count: 32 },
    ],
  },
  {
    key: "attendance",
    titleKey: "tours.groups.attendance",
    options: [
      { value: "inperson", labelKey: "tours.options.attendance.inperson", count: 62 },
      { value: "online", labelKey: "tours.options.attendance.online", count: 18 },
    ],
  },
];

const TOURS: CatalogTour[] = [
  { id: "riyadh-history", image: "/tours/riyadh.png", date: "2027-01-18", priceFrom: 850, month: "jan27", type: "heritage", budget: "b1500_3000", location: "sa", provider: "company", duration: "one", attendance: "inperson" },
  { id: "alula-adventure", image: "/hero/alula.png", date: "2027-02-21", priceFrom: 3200, month: "feb27", type: "nature", budget: "gt3000", location: "sa", provider: "company", duration: "multi", attendance: "inperson" },
  { id: "kuwait-online", image: "/tours/kuwait.png", date: "2027-01-08", priceFrom: 150, month: "jan27", type: "business", budget: "lt500", location: "kw", provider: "guide", duration: "half", attendance: "online" },
  { id: "cairo-culture", image: "/tours/cairo.png", date: "2026-12-12", priceFrom: 1200, month: "dec26", type: "culture", budget: "b500_1500", location: "eg", provider: "company", duration: "one", attendance: "inperson" },
  { id: "jeddah-food", image: "/hero/jeddah.png", date: "2027-03-15", priceFrom: 600, month: "mar27", type: "food", budget: "b500_1500", location: "sa", provider: "guide", duration: "half", attendance: "inperson" },
  { id: "diriyah-heritage", image: "/hero/diriyah.png", date: "2027-04-09", priceFrom: 1500, month: "apr27", type: "heritage", budget: "b1500_3000", location: "sa", provider: "company", duration: "one", attendance: "inperson" },
  { id: "abha-nature", image: "/hero/abha.png", date: "2027-02-05", priceFrom: 700, month: "feb27", type: "nature", budget: "b500_1500", location: "sa", provider: "guide", duration: "one", attendance: "inperson" },
  { id: "hegra-history", image: "/hero/hegra.png", date: "2027-03-22", priceFrom: 4100, month: "mar27", type: "heritage", budget: "gt3000", location: "sa", provider: "company", duration: "multi", attendance: "inperson" },
  { id: "dubai-shopping", image: "/places/hotel.png", date: "2026-12-28", priceFrom: 2200, month: "dec26", type: "shopping", budget: "b1500_3000", location: "ae", provider: "company", duration: "one", attendance: "inperson" },
];

export interface ToursQuery {
  selection: ToursSelection;
  month: string;
  search: string;
  sort: string;
}

/** Pure filter + sort over the catalog. Empty groups match everything. */
export function filterTours(tours: CatalogTour[], q: ToursQuery): CatalogTour[] {
  const term = q.search.trim().toLowerCase();

  const result = tours.filter((tour) => {
    if (q.month !== "all" && tour.month !== q.month) return false;

    for (const key of Object.keys(q.selection) as FilterGroupKey[]) {
      const picked = q.selection[key];
      if (picked.length && !picked.includes(tour[key] as string)) return false;
    }

    // Search matches the localized title/location; those live in i18n, so the
    // caller injects a resolver via `tour.__search` (see useToursCatalog()).
    if (term && !(tour as CatalogTour & { __search?: string }).__search?.includes(term)) {
      return false;
    }
    return true;
  });

  return result.sort((a, b) => {
    switch (q.sort) {
      case "oldest":
        return a.date.localeCompare(b.date);
      case "price_low":
        return a.priceFrom - b.priceFrom;
      case "price_high":
        return b.priceFrom - a.priceFrom;
      case "newest":
      default:
        return b.date.localeCompare(a.date);
    }
  });
}

export function useToursCatalog() {
  const { t, locale } = useI18n();

  /** Format an ISO date in the active locale (Arabic-Indic-free, long month). */
  function formatDate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  }

  // Attach a localized search blob so `filterTours` can match title/location
  // without knowing about i18n.
  const tours = computed<CatalogTour[]>(() =>
    TOURS.map((tour) => ({
      ...tour,
      __search: [
        t(`tours.samples.${tour.id}.title`),
        t(`tours.samples.${tour.id}.location`),
      ]
        .join(" ")
        .toLowerCase(),
    }))
  );

  return {
    tours,
    filterGroups: FILTER_GROUPS,
    months: MONTH_TABS,
    sortOptions: SORT_OPTIONS,
    formatDate,
  };
}
