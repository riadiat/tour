import { mdiShapeOutline, mdiViewGridOutline } from "@mdi/js";
import type { ExhibitionDetail } from "./useExhibitions";
import {
  EXPERIENCES_PER_PAGE,
  TYPE_ICONS,
  toExperienceItem,
  type ApiExperiencesResponse,
  type ExpFilter,
  type ExpType,
  type ExperienceItem,
} from "./useCityExperiences";

/**
 * The global experiences listing (/experiences) and experience details
 * (/experiences/[id]).
 *
 * The API has no cross-city endpoint, so the listing reads the region list
 * from GET tours/home (`city_highlights.regions`) and fetches
 * GET tours/regions/{id}/experiences for each in parallel (first 50 per
 * region), then merges them. Filtering, sorting and paging happen in the
 * browser over that merged list.
 *
 * Every experience today is an exhibition (`kind: "exhibition"`), whose detail
 * lives at GET network/exhibitions/{id}.
 */

export interface ExperienceRegion {
  id: string;
  name: string;
}

export interface AllExperiences {
  regions: (ExperienceRegion & { count: number })[];
  types: ExpType[];
  domains: ExpFilter[];
  /** Items tagged with the region they came from, for the city filter. */
  items: (ExperienceItem & { regionId: string })[];
}

export function useAllExperiences() {
  const api = useApi();
  const { t, locale } = useI18n();

  return useAsyncData<AllExperiences>(
    `experiences-all-${locale.value}`,
    async () => {
      const home = await api<{ data: { city_highlights?: { regions?: { id: number; name: string }[] } } }>("tours/home");
      const regions = home.data?.city_highlights?.regions ?? [];

      // One failing region shouldn't blank the page: it just contributes nothing.
      const lists = await Promise.all(
        regions.map((r) =>
          api<ApiExperiencesResponse>(`tours/regions/${r.id}/experiences`, {
            params: { per_page: EXPERIENCES_PER_PAGE },
          }).catch(() => null)
        )
      );
      if (regions.length && lists.every((l) => l === null)) {
        throw createError({ statusCode: 502, statusMessage: "Experiences unavailable" });
      }

      const items: AllExperiences["items"] = [];
      const seen = new Set<string>();
      lists.forEach((list, i) => {
        const regionId = String(regions[i]!.id);
        for (const row of list?.data ?? []) {
          const item = toExperienceItem(row, locale.value);
          // The same record can be listed under two regions; keep the first.
          if (seen.has(item.id)) continue;
          seen.add(item.id);
          items.push({ ...item, city: item.city || regions[i]!.name, regionId });
        }
      });

      // Only offer types and domains that actually have experiences.
      const typeLabels = new Map<string, string>();
      for (const list of lists) for (const ty of list?.filters?.types ?? []) typeLabels.set(ty.value, ty.label);
      const typeKeys = [...new Set(items.map((i) => i.typeKey).filter(Boolean))];
      const domainMap = new Map<string, string>();
      for (const i of items) if (i.domainKey) domainMap.set(i.domainKey, i.domainLabel);

      return {
        regions: regions.map((r) => ({
          id: String(r.id),
          name: r.name,
          count: items.filter((i) => i.regionId === String(r.id)).length,
        })),
        types: typeKeys.length > 1
          ? [
              { key: "all", label: t("experiences.all_types"), icon: mdiViewGridOutline },
              ...typeKeys.map((k) => ({ key: k, label: typeLabels.get(k) ?? k, icon: TYPE_ICONS[k] ?? mdiShapeOutline })),
            ]
          : [],
        domains: domainMap.size > 1
          ? [
              { key: "all", label: t("experiences.all_domains") },
              ...[...domainMap].map(([key, label]) => ({ key, label })).sort((a, b) => a.label.localeCompare(b.label, locale.value)),
            ]
          : [],
        items,
      };
    },
    { watch: [locale] }
  );
}

// --- Detail ---------------------------------------------------------------------

/** GET network/exhibitions/{id} — only the fields the page reads. */
interface ApiNetworkExhibition {
  id: number;
  title: string;
  content?: string | null;
  details?: string | null;
  address?: string | null;
  /** Usually a Google Maps link. */
  location?: string | null;
  city?: string | number | null;
  city_name?: string | null;
  price?: number | null;
  is_ticket_free?: boolean | null;
  categoryName?: string | null;
  image?: string | null;
  subscribers?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  has_ended?: boolean | null;
  status?: number | null;
  user_info?: { name: string; image?: string | null } | null;
}

/** Dates arrive as YYYY-MM-DD or DD-MM-YYYY; normalise to YYYY-MM-DD. */
function isoDate(value?: string | null): string | null {
  if (!value) return null;
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (ymd) return `${ymd[1]}-${ymd[2]}-${ymd[3]}`;
  const dmy = /^(\d{2})-(\d{2})-(\d{4})/.exec(value);
  return dmy ? `${dmy[3]}-${dmy[2]}-${dmy[1]}` : null;
}

/** Date (+ optional HH:MM) as an ISO string in Saudi time. */
function saudiDateTime(date: string | null, time?: string | null): string | null {
  if (!date) return null;
  const hm = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  return `${date}T${hm ? `${hm[1]!.padStart(2, "0")}:${hm[2]}` : "00:00"}:00+03:00`;
}

export interface ExperienceDetail extends ExhibitionDetail {
  /** Link to book on the main Riadiat platform. */
  bookUrl: string;
}

/** A single experience; resolves to `null` when it doesn't exist. */
export function useExperienceDetail(id: string) {
  const api = useApi();
  const { locale } = useI18n();
  const config = useRuntimeConfig();

  return useAsyncData<ExperienceDetail | null>(
    `experience-${id}`,
    async () => {
      let e: ApiNetworkExhibition | null;
      try {
        e = (await api<{ data: ApiNetworkExhibition | null }>(`network/exhibitions/${id}`)).data;
      } catch (err: unknown) {
        if ((err as { statusCode?: number }).statusCode === 404) return null;
        throw err;
      }
      if (!e || (e.status != null && e.status !== 1)) return null;

      // `city` is a city id; resolve its name from the cities list.
      let city = e.city_name ?? "";
      if (!city && e.city) {
        const cities = await api<{ data: { id: number; name: string }[] }>("user/cities", {
          params: { country_id: 250 },
        }).catch(() => ({ data: [] }));
        city = cities.data.find((c) => String(c.id) === String(e!.city))?.name ?? "";
      }

      const start = isoDate(e.start_date);
      const end = isoDate(e.end_date);
      const base = String(config.public.riadiatUrl || "https://riadiat.sa").replace(/\/+$/, "");

      return {
        id: e.id,
        title: e.title,
        category: e.categoryName ?? "",
        description: htmlToText(e.content || e.details || ""),
        tagline: "",
        goals: "",
        city,
        venue: placeLabel(e.address),
        image: e.image ?? "",
        price: e.is_ticket_free ? 0 : Number(e.price ?? 0),
        startsAt: saudiDateTime(start, e.start_time),
        endsAt: end && end !== start ? saudiDateTime(end, e.end_time) : null,
        allDay: !e.start_time,
        mapUrl: /^https?:\/\//i.test(e.location ?? "") ? e.location! : null,
        participants: Number(e.subscribers ?? 0),
        organizer: e.user_info?.name ? { name: e.user_info.name, image: e.user_info.image ?? "" } : null,
        bookUrl: `${base}${locale.value === "en" ? "/en" : ""}/network/exhibitions/${e.id}`,
      };
    },
    { watch: [locale] }
  );
}
