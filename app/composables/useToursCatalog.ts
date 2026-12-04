import type { Paginated, TourCardData } from "~/types";

/**
 * The "/tours" (مواعيد الجولات) listing, driven by GET tours/schedule.
 *
 * The endpoint owns filtering, sorting and pagination server-side and returns
 * the sidebar counts alongside the page of results, so this composable holds
 * the reactive query state, fires one `useAsyncData` fetch keyed by it, and
 * exposes the derived cards / filter groups / pagination. The collection only
 * supports two filter facets (country + attendance), `search`, three sort
 * orders, and page/per_page — there is no month bar or type/budget/etc. facet.
 *
 * Only the API is the source of truth for the option counts: each facet's
 * counts are computed by the backend with every *other* filter applied, so we
 * render `filters` verbatim rather than recomputing anything on the client.
 */

export type FilterGroupKey = "location" | "attendance";

export interface FilterOption {
  /** `country_ids[]` id (as a string) or `attendance[]` value (`in_person`/`online`). */
  value: string;
  /** Already-localized label from the API. */
  label: string;
  count: number;
}

export interface FilterGroup {
  key: FilterGroupKey;
  /** Already-localized section title. */
  title: string;
  /** The backend's "all" count for the facet (not necessarily the option sum). */
  all: number;
  options: FilterOption[];
}

export interface SortOption {
  value: string;
  labelKey: string;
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
  return { location: [], attendance: [] };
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
}

interface ScheduleResponse extends Paginated<TourCardData> {
  filters: ScheduleFilters;
}

const PER_PAGE = 9;

export function useToursCatalog() {
  const api = useApi();
  const { t, locale } = useI18n();

  // --- Reactive query state (owned here; the page binds to these refs) ------
  const selection = reactive<ToursSelection>(emptySelection());
  const search = ref("");
  const sort = ref("newest");
  const page = ref(1);

  // Debounce the free-text search so typing doesn't fire a request per keystroke.
  const searchTerm = ref("");
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  watch(search, (value) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchTerm.value = value.trim();
    }, 350);
  });

  const params = computed(() => ({
    search: searchTerm.value || undefined,
    "country_ids[]": selection.location.length ? selection.location.map(Number) : undefined,
    "attendance[]": selection.attendance.length ? selection.attendance : undefined,
    sort: sort.value,
    per_page: PER_PAGE,
    page: page.value,
  }));

  const { data, pending, error, refresh } = useAsyncData<ScheduleResponse | null>(
    "tours-schedule",
    async () => {
      try {
        return await api<ScheduleResponse>("tours/schedule", { params: params.value });
      } catch {
        return null;
      }
    },
    { watch: [params, locale] }
  );

  // Any change to the query (except the page itself) returns to page 1.
  watch(
    () => [JSON.stringify(selection), searchTerm.value, sort.value],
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
    return [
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

  const chips = computed<ActiveChip[]>(() => {
    const out: ActiveChip[] = [];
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
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  }

  return {
    // query state
    selection,
    search,
    sort,
    page,
    // results
    tours,
    total,
    totalPages,
    filterGroups,
    chips,
    pending,
    error,
    refresh,
    // helpers / config
    sortOptions: SORT_OPTIONS,
    formatDate,
  };
}
