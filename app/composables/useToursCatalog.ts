import type { Paginated, TourCardData } from "~/types";

/**
 * The "/tours" (مواعيد الجولات) listing, driven by GET tours/schedule.
 *
 * The endpoint owns filtering, sorting and pagination server-side and returns
 * the sidebar counts alongside the page of results, so this composable holds
 * the reactive query state, fires one `useAsyncData` fetch keyed by it, and
 * exposes the derived cards / filter groups / pagination. The API returns
 * counts for three sidebar facets (country, attendance, category); the budget
 * group uses fixed ranges (`price_min`/`price_max`, no counts) and the month
 * strip sends `date_from`/`date_to`. Plus `search`, three sort orders, and
 * page/per_page.
 *
 * The home hero search hands its choices over in the URL (`/tours?city=…`).
 * Those are read once here and sent as extra, chip-only filters:
 *   - `region`    → `region_ids[]` (the API has no city filter yet, so the
 *                   hero sends the chosen city's region; `city` is kept for
 *                   the chip label and for a future `city_ids[]`)
 *   - `category`  → `categories[]` (also a sidebar facet)
 *   - `price_max` → `price_max`
 *   - `date`      → `date_from` (Y-m-d; accepted but not yet applied by the API)
 *
 * Only the API is the source of truth for the option counts: each facet's
 * counts are computed by the backend with every *other* filter applied, so we
 * render `filters` verbatim rather than recomputing anything on the client.
 */

export type FilterGroupKey = "category" | "budget" | "location" | "attendance";

/** Single-value filters that only the home hero sets; shown as chips, not in the sidebar. */
export type ExtraFilterKey = "city" | "price" | "date";
export type ChipKey = FilterGroupKey | ExtraFilterKey;

export interface FilterOption {
  /** `country_ids[]` id (as a string), `attendance[]` or `categories[]` value. */
  value: string;
  /** Already-localized label from the API. */
  label: string;
  /** Omitted when the backend has no count for the option (e.g. budget). */
  count?: number;
}

export interface FilterGroup {
  key: FilterGroupKey;
  /** Already-localized section title. */
  title: string;
  /** The backend's "all" count for the facet (not necessarily the option sum). */
  all?: number;
  /** Radio-like: picking an option replaces the previous one. */
  single?: boolean;
  options: FilterOption[];
}

/**
 * Budget per person (design: الميزانية للشخص). The API has no budget facet, so
 * the ranges are fixed here and sent as `price_min` / `price_max`.
 */
const BUDGET_RANGES: Record<string, { min?: number; max?: number }> = {
  lt500: { max: 500 },
  b500_1500: { min: 500, max: 1500 },
  b1500_3000: { min: 1500, max: 3000 },
  gt3000: { min: 3000 },
};

/** One tab of the month strip: "YYYY-MM" plus its localized label. */
export interface MonthOption {
  value: string;
  label: string;
}

/** How many months the strip offers, starting with the current one. */
const MONTH_COUNT = 5;

export interface SortOption {
  value: string;
  labelKey: string;
}

/** Selected filter values, keyed by group. Empty array ⇒ "all" for that group. */
export type ToursSelection = Record<FilterGroupKey, string[]>;

/** One removable pill in the active-filters summary. */
export interface ActiveChip {
  group: ChipKey;
  value: string;
  label: string;
}

export function emptySelection(): ToursSelection {
  return { category: [], budget: [], location: [], attendance: [] };
}

/** The three sort orders the `tours/schedule` endpoint accepts. */
export const SORT_OPTIONS: SortOption[] = [
  { value: "newest", labelKey: "tours.sort.newest" },
  { value: "oldest", labelKey: "tours.sort.oldest" },
  { value: "soonest", labelKey: "tours.sort.soonest" },
];

/** The `filters` block returned alongside the schedule page. */
interface ScheduleFilters {
  countries: { all: number; options: { id: number; name: string; count: number }[] };
  attendance: { all: number; options: { value: string; label: string; count: number }[] };
  categories?: { all: number; options: { value: string; label: string; count: number }[] };
}

/** Hero-only filters (see the header comment). Empty string ⇒ not set. */
export interface ExtraFilters {
  city: string;
  region: string;
  price: string;
  date: string;
}

export function emptyExtras(): ExtraFilters {
  return { city: "", region: "", price: "", date: "" };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^\d+$/;

/** Read the hero's hand-off from the URL, dropping anything malformed. */
function extrasFromQuery(q: Record<string, unknown>): { extras: ExtraFilters; category: string[] } {
  const one = (v: unknown) => (Array.isArray(v) ? v[0] : v);
  const str = (v: unknown) => (typeof one(v) === "string" ? (one(v) as string).trim() : "");
  const city = str(q.city);
  const region = str(q.region);
  const price = str(q.price_max);
  const date = str(q.date);
  const category = str(q.category);
  return {
    extras: {
      city: ID_RE.test(city) ? city : "",
      region: ID_RE.test(region) ? region : "",
      price: ID_RE.test(price) ? price : "",
      date: DATE_RE.test(date) ? date : "",
    },
    category: category ? [category] : [],
  };
}

interface ScheduleResponse extends Paginated<TourCardData> {
  filters: ScheduleFilters;
}

const PER_PAGE = 9;

export function useToursCatalog() {
  const api = useApi();
  const { t, locale } = useI18n();
  const route = useRoute();

  // --- Reactive query state (owned here; the page binds to these refs) ------
  const initial = extrasFromQuery(route.query);
  const selection = reactive<ToursSelection>({ ...emptySelection(), category: initial.category });
  const extras = reactive<ExtraFilters>(initial.extras);
  const search = ref("");
  const sort = ref("newest");
  const page = ref(1);
  /** "YYYY-MM" from the month strip; "" ⇒ all dates. */
  const month = ref("");

  // Debounce the free-text search so typing doesn't fire a request per keystroke.
  const searchTerm = ref("");
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  watch(search, (value) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchTerm.value = value.trim();
    }, 350);
  });

  const params = computed(() => {
    // A sidebar budget range wins over the hero's single "up to" price.
    const budget = BUDGET_RANGES[selection.budget[0] ?? ""];
    // A month tab is sent as that month's first and last day. The API moves
    // each recurring tour to its next session on/after `date_from` and drops
    // those past `date_to`.
    let dateFrom = extras.date || undefined;
    let dateTo: string | undefined;
    if (month.value) {
      const [y, m] = month.value.split("-").map(Number) as [number, number];
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
      dateFrom = `${month.value}-01`;
      dateTo = `${month.value}-${String(last).padStart(2, "0")}`;
    }
    return {
      search: searchTerm.value || undefined,
      "country_ids[]": selection.location.length ? selection.location.map(Number) : undefined,
      "attendance[]": selection.attendance.length ? selection.attendance : undefined,
      "categories[]": selection.category.length ? selection.category : undefined,
      "region_ids[]": extras.region ? [Number(extras.region)] : undefined,
      price_min: budget?.min,
      price_max: budget ? budget.max : extras.price ? Number(extras.price) : undefined,
      date_from: dateFrom,
      date_to: dateTo,
      sort: sort.value,
      per_page: PER_PAGE,
      page: page.value,
    };
  });

  /** The current month and the next few, labelled like "ديسمبر 2026". */
  const monthOptions = computed<MonthOption[]>(() => {
    const now = new Date();
    return Array.from({ length: MONTH_COUNT }, (_, i) => {
      const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() + i, 1));
      const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      return { value, label: formatDisplayDate(d, locale.value, { month: "long", year: "numeric", timeZone: "UTC" }) };
    });
  });

  // Errors are allowed to surface (not swallowed into `null`) so the UI can
  // tell "no tours" apart from "request failed" and offer a retry. The key is
  // static, so the previous page stays in `data` while a new query loads.
  const { data, status, error, refresh } = useAsyncData<ScheduleResponse>(
    "tours-schedule",
    () => api<ScheduleResponse>("tours/schedule", { params: params.value }),
    { watch: [params, locale] }
  );
  const pending = computed(() => status.value === "pending" || status.value === "idle");

  /** True between a keystroke and the debounced request firing. */
  const searching = computed(() => search.value.trim() !== searchTerm.value);

  // Any change to the query (except the page itself) returns to page 1.
  watch(
    () => [JSON.stringify(selection), JSON.stringify(extras), searchTerm.value, sort.value, month.value],
    () => {
      page.value = 1;
    }
  );

  const tours = computed<TourCardData[]>(() => data.value?.data ?? []);
  const total = computed(() => data.value?.meta.total ?? 0);
  const totalPages = computed(() => Math.max(1, data.value?.meta.last_page ?? 1));

  const filterGroups = computed<FilterGroup[]>(() => {
    const f = data.value?.filters;
    if (!f) return [];
    // Design order: type, budget, place, attendance.
    return [
      ...(f.categories
        ? [
            {
              key: "category" as const,
              title: t("tours.groups.type"),
              all: f.categories.all ?? 0,
              options: f.categories.options.map((c) => ({
                value: c.value,
                label: c.label,
                count: c.count,
              })),
            },
          ]
        : []),
      {
        key: "budget",
        title: t("tours.groups.budget"),
        single: true,
        options: Object.keys(BUDGET_RANGES).map((value) => ({
          value,
          label: t(`tours.options.budget.${value}`),
        })),
      },
      {
        key: "location",
        title: t("tours.groups.location"),
        all: f.countries?.all ?? 0,
        options: (f.countries?.options ?? []).map((c) => ({
          value: String(c.id),
          label: c.name,
          count: c.count,
        })),
      },
      {
        key: "attendance",
        title: t("tours.groups.attendance"),
        all: f.attendance?.all ?? 0,
        options: (f.attendance?.options ?? []).map((a) => ({
          value: a.value,
          label: a.label,
          count: a.count,
        })),
      },
    ];
  });

  // The city chip needs the city's name, which only tours/home carries. Fetch it
  // only when the hero actually handed a city over (shared, deduped request).
  const home = extras.city ? useToursHome().data : ref(null);
  const cityLabel = computed(
    () =>
      home.value?.hero?.search?.destinations?.find((d) => String(d.id) === extras.city)?.name ??
      t("tours.chips.destination")
  );

  const chips = computed<ActiveChip[]>(() => {
    const out: ActiveChip[] = [];
    if (extras.city || extras.region) out.push({ group: "city", value: extras.city, label: cityLabel.value });
    if (extras.date) out.push({ group: "date", value: extras.date, label: t("tours.chips.from_date", { date: formatDate(extras.date) }) });
    if (extras.price)
      out.push({
        group: "price",
        value: extras.price,
        label: t("tours.chips.price_max", { price: Number(extras.price).toLocaleString(locale.value === "en" ? "en-US" : "ar-SA") }),
      });
    for (const group of filterGroups.value) {
      for (const value of selection[group.key]) {
        const opt = group.options.find((o) => o.value === value);
        if (opt) out.push({ group: group.key, value, label: opt.label });
      }
    }
    return out;
  });

  /** Format a date the API may send as ISO ("2026-12-15") into the active locale. */
  function formatDate(value?: string | null) {
    return formatDisplayDate(value, locale.value);
  }

  return {
    // query state
    selection,
    extras,
    search,
    sort,
    page,
    month,
    monthOptions,
    // results
    tours,
    total,
    totalPages,
    filterGroups,
    chips,
    pending,
    searching,
    error,
    refresh,
    // helpers / config
    sortOptions: SORT_OPTIONS,
    formatDate,
  };
}
