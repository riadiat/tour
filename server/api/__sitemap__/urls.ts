/**
 * Dynamic sitemap source (registered in nuxt.config → sitemap.sources): every
 * public detail page the API currently lists. Paths are locale-neutral and
 * `_i18nTransform` makes the sitemap module emit the Arabic (unprefixed) and
 * English (/en) URL of each, with ar/en/x-default alternates.
 *
 * Only ids the API returns as public are listed — no guessing, and no
 * `lastmod` since the list endpoints carry no reliable update date. Each source
 * fails on its own: a slow endpoint drops its URLs, not the whole sitemap.
 */
import type { SitemapUrlInput } from "#sitemap/types";

interface Paged<T> {
  data?: T[] | null;
  meta?: { last_page?: number } | null;
}

type IdRow = { id?: number | string | null };
type ExperienceRow = IdRow & { kind?: string | null };
type Region = { id: number | string; name?: string };

const PER_PAGE = 50; // API maximum for tours/schedule, tours/guides, …/experiences
const MAX_PAGES = 40;

export default defineSitemapEventHandler(async () => {
  const base = String(useRuntimeConfig().public.apiBaseURL || "").replace(/\/+$/, "");
  if (!base) return [];

  const get = <T>(path: string, query?: Record<string, string | number>) =>
    $fetch<T>(`${base}/${path}`, {
      query,
      headers: { Accept: "application/json", "Accept-Language": "ar" },
      timeout: 10_000,
    });

  /** Every row of a paginated list (`pageParam` is per_page or paginate). */
  async function all<T>(path: string, pageParam: "per_page" | "paginate"): Promise<T[]> {
    const rows: T[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await get<Paged<T>>(path, { [pageParam]: PER_PAGE, page });
      rows.push(...(res.data ?? []));
      if (page >= (res.meta?.last_page ?? 1)) break;
    }
    return rows;
  }

  const ids = (rows: IdRow[]) => [...new Set(rows.map((r) => r.id).filter((id) => id != null && id !== ""))];

  const safe = async (label: string, run: () => Promise<string[]>): Promise<string[]> => {
    try {
      return await run();
    } catch (err) {
      console.warn(`[sitemap] ${label} skipped:`, (err as Error)?.message ?? err);
      return [];
    }
  };

  const regions = await get<{ data?: { city_highlights?: { regions?: Region[] } } }>("tours/home")
    .then((r) => r.data?.city_highlights?.regions ?? [])
    .catch(() => [] as Region[]);

  const groups = await Promise.all([
    safe("tours", async () => ids(await all<IdRow>("tours/schedule", "per_page")).map((id) => `/tours/${id}`)),
    safe("guides", async () => ids(await all<IdRow>("tours/guides", "per_page")).map((id) => `/guides/${id}`)),
    safe("exhibitions", async () =>
      ids(await all<IdRow>("upcoming-event-tour", "paginate")).map((id) => `/exhibitions/${id}`)
    ),
    safe("workspaces", async () => ids(await all<IdRow>("workspaces", "paginate")).map((id) => `/workspaces/${id}`)),
    safe("cities", async () => regions.flatMap((r) => [`/cities/${r.id}`, `/cities/${r.id}/experiences`])),
    // A city guide page only exists when the region has a guide (else 404).
    safe("city guides", async () => {
      const found = await Promise.all(
        regions.map((r) =>
          get<{ data?: unknown }>(`tours/regions/${r.id}/city-guide`)
            .then((res) => (res.data ? `/cities/${r.id}/guide` : null))
            .catch(() => null)
        )
      );
      return found.filter((p): p is string => !!p);
    }),
    // Experiences: network exhibitions → /experiences/{id}; company
    // experiences → /experiences/company/{id} (two id spaces).
    safe("experiences", async () => {
      const lists = await Promise.all(
        regions.map((r) => all<ExperienceRow>(`tours/regions/${r.id}/experiences`, "per_page").catch(() => []))
      );
      return [
        ...new Set(
          lists
            .flat()
            .filter((e) => e.id != null)
            .map((e) => (e.kind === "experience" ? `/experiences/company/${e.id}` : `/experiences/${e.id}`))
        ),
      ];
    }),
  ]);

  return [...new Set(groups.flat())].map<SitemapUrlInput>((loc) => ({ loc, _i18nTransform: true }));
});
