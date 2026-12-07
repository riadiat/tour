/**
 * Upcoming events — GET /api/v1/upcoming-event-tour (public).
 *
 * Response: `data[]` with `id · name · type · bio · price · location ·
 * joiners_number · goals · description · users[] · created_at · workspaces[] ·
 * serivces[]` (sic). Paginated with `paginate`/`page` but **without `meta`**,
 * so there's no total: stop when `data` comes back empty.
 *
 * Non-critical: resolves to `null` on failure so callers can fall back to
 * their placeholder content.
 */
export interface UpcomingEvent {
  id: number;
  name: string;
  type?: string | { id?: number; name?: string } | null;
  bio?: string | null;
  price?: number | string | null;
  location?: string | null;
  joiners_number?: number | null;
  goals?: string | null;
  description?: string | null;
  image?: string | null;
  /** ISO start date-time, e.g. "2026-12-26T17:00:00+03:00". */
  starts_at?: string | null;
  city?: { id: number; name: string } | null;
  created_at?: string | null;
}

export function useUpcomingEvents(paginate = 4) {
  const api = useApi();
  const { locale } = useI18n();

  return useAsyncData<UpcomingEvent[] | null>(
    `upcoming-events-${paginate}-${locale.value}`,
    async () => {
      try {
        const res = await api<{ data: UpcomingEvent[] }>("upcoming-event-tour", {
          params: { paginate, page: 1 },
        });
        return res.data ?? [];
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );
}
