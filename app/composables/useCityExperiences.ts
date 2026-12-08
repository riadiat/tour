/**
 * City experiences listing (`/cities/[id]/experiences`), from the live API
 * (shapes checked 2026-12-07):
 *
 *   GET tours/regions/{id}                       → { id, name, … } (404 → unknown city)
 *   GET tours/regions/{id}/experiences?per_page= → items + meta + filters { types, domains } + featured
 *
 * The list pages exhibitions AND published experiences of approved companies
 * together (QA reply §9). Every row has `kind`: `"exhibition"` opens the
 * exhibition page (/experiences/{id}), `"experience"` opens
 * /experiences/company/{id} (GET tours/experiences/{id}). Ids of the two kinds
 * can coincide, so a card's `id` is `kind-id`. `per_page` caps at 50, so the
 * first 50 are loaded and filtered/sorted in the browser (the global
 * /experiences page merges several regions the same way). `featured[]` is always empty and its item shape is undocumented,
 * so the featured strip stays hidden until it's specified.
 */
import {
  mdiViewGridOutline,
  mdiTools,
  mdiSilverwareForkKnife,
  mdiDramaMasks,
  mdiHiking,
  mdiSpa,
  mdiPalette,
  mdiWeatherNight,
  mdiHomeCityOutline,
  mdiImageMultipleOutline,
  mdiHandshakeOutline,
  mdiAccountGroupOutline,
  mdiSchoolOutline,
  mdiShapeOutline,
} from "@mdi/js";

/** A `{ key, label }` filter chip. The first chip (`all`) clears the filter. */
export interface ExpFilter {
  key: string;
  label: string;
}

/** A top-level experience type — a big icon tab in the header row. */
export interface ExpType extends ExpFilter {
  /** MDI path string, rendered through `<AppIcon>`. */
  icon: string;
}

/** The person hosting the experience, shown in the card footer. */
export interface ExpHost {
  name: string;
  role: string | null;
  avatar: string | null;
}

/** One card in the experiences grid. */
export interface ExperienceItem {
  /** `kind-id` — unique across exhibitions and company experiences. */
  id: string;
  kind: "exhibition" | "experience";
  /** Detail page, when the item's kind has one (exhibitions today). */
  to: string | null;
  typeKey: string;
  domainKey: string;
  domainLabel: string;
  /** Pill label: type · domain (domain only when the API sends one). */
  pill: string;
  city: string;
  title: string;
  /** ISO date, for "soonest" sorting. */
  startsAt: string | null;
  /** Floating date badge over the image. */
  date?: { day: string; month: string };
  /** 0–5; `null` hides the rating row. */
  rating: number | null;
  host: ExpHost | null;
  price: number | null;
  image: string | null;
}

/** A highlighted card in the dark "featured" strip (not served yet). */
export interface FeaturedExperience {
  id: string;
  image: string;
  seats: number;
  title: string;
  subtitle: string;
  meta: string;
}

export interface CityExperiences {
  id: string;
  name: string;
  /** Total experiences in the city (meta.total). */
  total: number;
  types: ExpType[];
  domains: ExpFilter[];
  featured: FeaturedExperience[];
  items: ExperienceItem[];
}

/** One row of GET tours/regions/{id}/experiences. */
export interface ApiExperience {
  /** `"exhibition"` → GET network/exhibitions/{id}; `"experience"` → GET tours/experiences/{id}. */
  kind?: string | null;
  id: number;
  type: { value: string; label: string } | null;
  domain: { value: string | number; label: string } | null;
  title: string;
  image: string | null;
  city: string | null;
  date: string | null;
  rating: number | null;
  price: number | null;
  host: { name: string; role: string | null; photo: string | null } | null;
}

export interface ApiExperiencesResponse {
  data: ApiExperience[];
  meta?: { total?: number; last_page?: number };
  filters?: {
    types?: { value: string; label: string }[];
    domains?: { value: string | number; label: string; count?: number }[];
  };
}

export const TYPE_ICONS: Record<string, string> = {
  evening: mdiWeatherNight,
  visit: mdiHomeCityOutline,
  exhibition: mdiImageMultipleOutline,
  service: mdiHandshakeOutline,
  meeting: mdiAccountGroupOutline,
  course: mdiSchoolOutline,
  workshop: mdiTools,
  tasting: mdiSilverwareForkKnife,
  cultural: mdiDramaMasks,
  adventure: mdiHiking,
  wellness: mdiSpa,
  craft: mdiPalette,
};

/** The API's max page size for this endpoint. */
export const EXPERIENCES_PER_PAGE = 50;
const PER_PAGE = EXPERIENCES_PER_PAGE;

/** Map one API row to a card, linked by its `kind`. */
export function toExperienceItem(e: ApiExperience, locale: string): ExperienceItem {
  const d = e.date ? new Date(e.date) : null;
  const valid = !!d && !Number.isNaN(d.getTime());
  // Day/month in Riyadh time (a midnight +03:00 date is still "yesterday" in UTC).
  const dayFmt = new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: EVENT_TIME_ZONE });
  const monthFmt = new Intl.DateTimeFormat(dateLocaleTag(locale), { month: "short", timeZone: EVENT_TIME_ZONE });
  const kind = e.kind === "experience" ? "experience" : "exhibition";
  return {
    id: `${kind}-${e.id}`,
    kind,
    to: kind === "experience" ? `/experiences/company/${e.id}` : `/experiences/${e.id}`,
    typeKey: e.type?.value ?? "",
    domainKey: e.domain?.value != null ? String(e.domain.value) : "",
    domainLabel: e.domain?.label ?? "",
    pill: [e.type?.label, e.domain?.label].filter(Boolean).join(" · "),
    city: e.city ?? "",
    title: e.title,
    startsAt: valid ? e.date : null,
    date: valid ? { day: dayFmt.format(d!), month: monthFmt.format(d!) } : undefined,
    rating: e.rating ?? null,
    host: e.host?.name ? { name: e.host.name, role: e.host.role ?? null, avatar: e.host.photo ?? null } : null,
    price: e.price ?? null,
    image: e.image ?? null,
  };
}

export function useCityExperiences(id: MaybeRefOrGetter<string>) {
  const api = useApi();
  const { t, locale } = useI18n();

  const isNotFound = (err: unknown) => {
    const e = err as { status?: number; statusCode?: number };
    return (e?.status ?? e?.statusCode) === 404;
  };

  return useAsyncData<CityExperiences | null>(
    () => `city-experiences-${toValue(id)}-${locale.value}`,
    async () => {
      const regionId = toValue(id);
      try {
        const [region, list] = await Promise.all([
          api<{ data: { id: number; name: string } }>(`tours/regions/${regionId}`),
          api<ApiExperiencesResponse>(`tours/regions/${regionId}/experiences`, {
            params: { per_page: PER_PAGE },
          }),
        ]);
        if (!region.data) return null;

        const items = (list.data ?? []).map((e) => toExperienceItem(e, locale.value));

        const types = list.filters?.types ?? [];
        const domains = list.filters?.domains ?? [];

        return {
          id: regionId,
          name: region.data.name,
          total: list.meta?.total ?? items.length,
          types: [
            { key: "all", label: t("experiences.all_types"), icon: mdiViewGridOutline },
            ...types.map((ty) => ({ key: ty.value, label: ty.label, icon: TYPE_ICONS[ty.value] ?? mdiShapeOutline })),
          ],
          domains: domains.length
            ? [{ key: "all", label: t("experiences.all_domains") }, ...domains.map((dm) => ({ key: String(dm.value), label: dm.label }))]
            : [],
          featured: [],
          items,
        };
      } catch (err) {
        if (isNotFound(err)) return null;
        throw err;
      }
    },
    { watch: [() => toValue(id), locale] }
  );
}
