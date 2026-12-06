import type { TourRelated } from "~/types";

/**
 * Sections under a tour's details — GET /api/v1/tours/{id}/related.
 *
 * Guides, accommodations, other tours and exhibitions, all scoped to the
 * tour's city ("… in Riyadh"). Non-critical: on failure (or a 404 for a draft
 * tour) it resolves to `null` and the page simply hides those sections, per
 * the collection note "hide any section whose list comes back empty".
 */
export function useTourRelated(id: string) {
  const api = useApi();
  const { locale } = useI18n();

  return useAsyncData<TourRelated | null>(
    `tour-${id}-related`,
    async () => {
      try {
        return (await api<{ data: TourRelated }>(`tours/${id}/related`)).data ?? null;
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );
}
