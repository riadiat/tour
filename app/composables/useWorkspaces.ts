import type { Paginated } from "~/types";

/**
 * Places / workspaces (أماكن الإقامة والتجارب والعمل) — all public:
 *
 *   GET workspaces             list; filters `category_id`, `sub_category_id`,
 *                              `city_id`, `feature_ids[i]`, `min_price`,
 *                              `max_price`; paged with `paginate` + `page`
 *   GET workspaces/{id}        detail (rates, rules, discounts, host… inline)
 *   GET workspace-categories   two-level tree (stays / experiences / work)
 *   GET workspace-features     amenity catalogue
 *   GET user/cities            Saudi cities (country_id=250)
 *
 * Free-text `search` exists on the API but currently returns nothing for any
 * term, so the listing doesn't offer it.
 */

// --- Raw API shapes (only the fields we read) --------------------------------

interface ApiWorkspaceFeature {
  id: number;
  title: string;
  image?: string | null;
}

interface ApiCancelPolicy {
  name?: string | null;
  description?: string | null;
}

export interface ApiWorkspace {
  id: number;
  title?: string | null;
  place_name?: string | null;
  description?: string | null;
  image_path?: string | null;
  medias?: { id: number; image: string }[] | null;
  price?: { hour?: number | string | null; day?: number | string | null } | null;
  address?: string | null;
  location?: { lat?: string | null; lng?: string | null; name?: string | null } | null;
  city_name?: string | null;
  region_name?: string | null;
  features?: ApiWorkspaceFeature[] | null;
  category?: { id: number; title: string } | null;
  sub_category?: { id: number; title: string } | null;
  booking_status?: "available" | "countdown" | "closed" | string | null;
  seats_count?: number | null;
  place_area?: string | number | null;
  properties?: { area?: string | number | null; place_area?: string | number | null; seats_count?: number | null; guests_count?: number | null; beds_count?: number | null } | null;
  working_days?: { weekday: number; is_open: boolean }[] | null;
  working_hours?: { weekday: number; start_time: string; end_time: string }[] | null;
  rules?: string[] | null;
  discounts?: { id: number; title: string; description?: string | null }[] | null;
  short_stay_cancellation?: ApiCancelPolicy | null;
  long_stay_cancellation?: ApiCancelPolicy | null;
  short_cancel_policy?: ApiCancelPolicy | null;
  long_cancel_policy?: ApiCancelPolicy | null;
  user_info?: { id: number; name: string; image?: string | null; job_title?: string | null; bio?: string | null } | null;
  rate?: { count: number; average: number } | null;
  rates?: { id: number; rate?: number; rating?: number; comment?: string | null; note?: string | null; name?: string; user_name?: string; image?: string | null; user?: { name?: string; image?: string | null } }[] | null;
  created_at?: string | null;
}

export interface WorkspaceCategory {
  id: number;
  title: string;
  children: { id: number; title: string }[];
}

// --- App shapes ---------------------------------------------------------------

export type PriceUnit = "day" | "hour";

export interface WorkspaceCard {
  id: number;
  title: string;
  /** Sub-category (or category) label for the type pill. */
  type: string;
  location: string;
  images: string[];
  price: number;
  priceUnit: PriceUnit;
  amenities: string[];
  available: boolean;
}

export interface WorkspaceDetail extends WorkspaceCard {
  category: string;
  description: string;
  priceHour: number;
  priceDay: number;
  coords: { lat: number; lng: number } | null;
  area: number;
  seats: number;
  features: { id: number; title: string; image: string }[];
  rules: string[];
  discounts: { id: number; title: string; description: string }[];
  policies: { key: string; name: string; description: string }[];
  /** 0 = Sunday … 6 = Saturday, open days only, with optional hours. */
  openDays: { weekday: number; start?: string; end?: string }[];
  host: { name: string; image: string; title: string } | null;
  rating: { average: number; count: number };
  reviews: { id: number; name: string; image: string; rating: number; comment: string }[];
  bookingStatus: string;
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function images(w: ApiWorkspace): string[] {
  const list = [w.image_path, ...(w.medias ?? []).map((m) => m.image)].filter((s): s is string => !!s);
  return [...new Set(list)];
}

function toCard(w: ApiWorkspace): WorkspaceCard {
  const day = num(w.price?.day);
  const hour = num(w.price?.hour);
  return {
    id: w.id,
    title: w.title || w.place_name || "",
    type: w.sub_category?.title || w.category?.title || "",
    // `address` / `location.name` are free text and sometimes placeholders, so
    // the city leads and the address only shows when it adds something.
    location: [w.city_name, placeLabel(w.location?.name, w.address)]
      .filter((v) => v && v !== "address")
      .filter((v, i, a) => a.indexOf(v) === i)
      .join("، "),
    images: images(w),
    price: day || hour,
    priceUnit: day ? "day" : "hour",
    amenities: (w.features ?? []).map((f) => f.title),
    available: (w.booking_status ?? "available") === "available",
  };
}

function toDetail(w: ApiWorkspace): WorkspaceDetail {
  const lat = Number(w.location?.lat);
  const lng = Number(w.location?.lng);
  const hours = new Map((w.working_hours ?? []).map((h) => [h.weekday, h]));
  const openDays = (w.working_days ?? [])
    .filter((d) => d.is_open)
    .map((d) => ({ weekday: d.weekday, start: hours.get(d.weekday)?.start_time, end: hours.get(d.weekday)?.end_time }));
  const policies = [
    { key: "short", p: w.short_stay_cancellation ?? w.short_cancel_policy },
    { key: "long", p: w.long_stay_cancellation ?? w.long_cancel_policy },
  ]
    .filter((x) => x.p?.description)
    .map((x) => ({ key: x.key, name: x.p!.name ?? "", description: x.p!.description ?? "" }));

  return {
    ...toCard(w),
    category: w.category?.title ?? "",
    description: w.description ?? "",
    priceHour: num(w.price?.hour),
    priceDay: num(w.price?.day),
    coords: Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng) ? { lat, lng } : null,
    area: num(w.properties?.area ?? w.properties?.place_area ?? w.place_area),
    seats: num(w.properties?.seats_count ?? w.seats_count ?? w.properties?.guests_count),
    features: (w.features ?? []).map((f) => ({ id: f.id, title: f.title, image: f.image ?? "" })),
    rules: (w.rules ?? []).filter(Boolean),
    discounts: (w.discounts ?? []).map((d) => ({ id: d.id, title: d.title, description: d.description ?? "" })),
    policies,
    openDays,
    host: w.user_info
      ? { name: w.user_info.name, image: w.user_info.image ?? "", title: w.user_info.job_title ?? "" }
      : null,
    rating: { average: num(w.rate?.average), count: num(w.rate?.count) },
    reviews: (w.rates ?? []).map((r) => ({
      id: r.id,
      name: r.name ?? r.user_name ?? r.user?.name ?? "",
      image: r.image ?? r.user?.image ?? "",
      rating: num(r.rate ?? r.rating),
      comment: r.comment ?? r.note ?? "",
    })),
    bookingStatus: w.booking_status ?? "available",
  };
}

// --- Lookups -----------------------------------------------------------------

/** Category tree, amenity catalogue and cities for the listing filters. */
export function useWorkspaceLookups() {
  const api = useApi();
  const { locale } = useI18n();

  return useAsyncData(
    `workspace-lookups-${locale.value}`,
    async () => {
      const [cats, feats, cities] = await Promise.all([
        api<{ data: WorkspaceCategory[] }>("workspace-categories").catch(() => ({ data: [] })),
        api<{ data: ApiWorkspaceFeature[] }>("workspace-features").catch(() => ({ data: [] })),
        api<{ data: { id: number; name: string }[] }>("user/cities", { params: { country_id: 250 } }).catch(() => ({ data: [] })),
      ]);
      // The catalogue repeats some titles under different ids; keep the first.
      const seen = new Set<string>();
      const features = (feats.data ?? []).filter((f) => !seen.has(f.title) && !!seen.add(f.title));
      return {
        categories: cats.data ?? [],
        features: features.map((f) => ({ id: f.id, title: f.title })),
        cities: (cities.data ?? []).map((c) => ({ id: c.id, name: c.name })),
      };
    },
    { watch: [locale], default: () => ({ categories: [], features: [], cities: [] }) }
  );
}

// --- List ----------------------------------------------------------------------

export interface WorkspaceQuery {
  category?: number;
  sub?: number;
  city?: number;
  features: number[];
  min?: number;
  max?: number;
  page: number;
}

export const WORKSPACES_PER_PAGE = 8;

export function useWorkspacesList(query: Ref<WorkspaceQuery>) {
  const api = useApi();
  const { locale } = useI18n();

  const params = computed(() => {
    const q = query.value;
    const p: Record<string, unknown> = {
      category_id: q.category,
      sub_category_id: q.sub,
      city_id: q.city,
      min_price: q.min || undefined,
      max_price: q.max || undefined,
      paginate: WORKSPACES_PER_PAGE,
      page: q.page,
    };
    q.features.forEach((id, i) => (p[`feature_ids[${i}]`] = id));
    return p;
  });

  const { data, status, error, refresh } = useAsyncData(
    "workspaces-list",
    () => api<Paginated<ApiWorkspace>>("workspaces", { params: params.value }),
    { watch: [params, locale] }
  );

  return {
    items: computed(() => (data.value?.data ?? []).map(toCard)),
    total: computed(() => data.value?.meta?.total ?? 0),
    totalPages: computed(() => Math.max(1, data.value?.meta?.last_page ?? 1)),
    pending: computed(() => status.value === "pending" || status.value === "idle"),
    error,
    refresh,
  };
}

/** A few places for the home section; `null` on failure so it can hide. */
export function useFeaturedWorkspaces(count = 3) {
  const api = useApi();
  const { locale } = useI18n();
  return useAsyncData(
    `workspaces-featured-${count}-${locale.value}`,
    async () => {
      try {
        const res = await api<Paginated<ApiWorkspace>>("workspaces", { params: { paginate: count, page: 1 } });
        return (res.data ?? []).map(toCard);
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );
}

// --- Detail --------------------------------------------------------------------

/** A single place; resolves to `null` when it doesn't exist. */
export function useWorkspaceDetail(id: string) {
  const api = useApi();
  const { locale } = useI18n();

  return useAsyncData(
    `workspace-${id}`,
    async () => {
      try {
        const res = await api<{ data: ApiWorkspace | null }>(`workspaces/${id}`);
        return res.data ? toDetail(res.data) : null;
      } catch (err: unknown) {
        if ((err as { statusCode?: number }).statusCode === 404) return null;
        throw err;
      }
    },
    { watch: [locale] }
  );
}
