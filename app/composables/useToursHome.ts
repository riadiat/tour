import type { HighlightItem, Paginated, ToursHome } from "~/types";

/**
 * The whole tours landing page in one request — GET /api/v1/tours/home.
 *
 * The collection is explicit: "render the whole page from this single request".
 * We key the `useAsyncData` call by locale so every Home* section that calls
 * `useToursHome()` shares one fetch (Nuxt dedupes by key) and it refetches when
 * the language changes. Non-critical: on failure it resolves to `null` and each
 * section falls back to its localized placeholder content.
 */
export function useToursHome() {
  const api = useApi();
  const { locale } = useI18n();

  // ~11 components (every Home* section, the footer, contact info…) share this
  // key. `dedupe: "defer"` makes each later caller join the in-flight request;
  // the default "cancel" made every mounting consumer abort and re-send it, so
  // one client navigation (e.g. the redirect after login) fired ~11 requests.
  // The key is reactive, so a language switch loads that locale's own entry.
  return useAsyncData<ToursHome | null>(
    () => `tours-home-${locale.value}`,
    async () => {
      try {
        const res = await api<{ data: ToursHome }>("tours/home");
        return res.data ?? null;
      } catch {
        return null;
      }
    },
    { dedupe: "defer" }
  );
}

/** Filters for the "explore cities" section — GET /api/v1/tours/highlights. */
export interface HighlightsParams {
  region_id?: number;
  kind?: string;
  category?: string;
  paginate?: number;
  page?: number;
}

/**
 * Client-side filtering of the landmarks/figures grid. Driven by user
 * interaction (region / kind / category), so it runs on demand rather than at
 * SSR time. Returns the ofetch promise; the caller owns loading/error state.
 */
export function useTourHighlights() {
  const api = useApi();
  return (params: HighlightsParams) =>
    api<Paginated<HighlightItem>>("tours/highlights", { params });
}
