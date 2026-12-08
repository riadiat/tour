import type { Exhibition, Paginated } from "~/types";
import type { UpcomingEvent } from "./useUpcomingEvents";

/**
 * Exhibitions & events — GET upcoming-event-tour (list) and
 * GET upcoming-event-tour/{id} (detail). Both are public.
 *
 * The list honours `paginate`/`page` and returns `meta.last_page`; it accepts
 * no search/city/status filters, so the listing page only paginates.
 */

/** List and detail share one payload shape. */
export type ApiExhibition = UpcomingEvent;

export interface ExhibitionDetail extends Exhibition {
  /** Short tagline (`bio`). */
  tagline: string;
  goals: string;
  /** Venue as written by the organiser, e.g. "جدة التاريخية". */
  venue: string;
  startsAt: string | null;
  /** End date-time for multi-day events. */
  endsAt?: string | null;
  /** True when only a date is known (no start time to show). */
  allDay?: boolean;
  /** Google Maps link for the venue. */
  mapUrl?: string | null;
  organizer?: { name: string; image: string } | null;
  participants: number;
}

const typeLabel = (type: UpcomingEvent["type"]) =>
  (typeof type === "string" ? type : type?.name) ?? "";

/** Card shape shared by the home section and the listing grid. */
export function toExhibition(e: ApiExhibition): Exhibition {
  return {
    id: e.id,
    category: typeLabel(e.type),
    title: e.name,
    description: e.description || e.bio || "",
    city: placeLabel(e.city?.name, e.location),
    image: e.image || "",
    price: Number(e.price ?? 0),
    startsAt: e.starts_at ?? null,
  };
}

function toDetail(e: ApiExhibition): ExhibitionDetail {
  return {
    ...toExhibition(e),
    description: e.description || "",
    tagline: e.bio || "",
    goals: e.goals || "",
    venue: placeLabel(e.location),
    startsAt: e.starts_at ?? null,
    participants: Number(e.joiners_number ?? 0),
  };
}

export const EXHIBITIONS_PER_PAGE = 9;

/** One page of the exhibitions listing. Errors surface so the UI can retry. */
export function useExhibitionsList(page: Ref<number>) {
  const api = useApi();
  const { locale } = useI18n();

  const { data, status, error, refresh } = useAsyncData(
    "exhibitions-list",
    () =>
      api<Paginated<ApiExhibition>>("upcoming-event-tour", {
        params: { paginate: EXHIBITIONS_PER_PAGE, page: page.value },
      }),
    { watch: [page, locale] }
  );

  return {
    items: computed(() => (data.value?.data ?? []).map(toExhibition)),
    total: computed(() => data.value?.meta?.total ?? 0),
    totalPages: computed(() => Math.max(1, data.value?.meta?.last_page ?? 1)),
    pending: computed(() => status.value === "pending" || status.value === "idle"),
    error,
    refresh,
  };
}

/** A single exhibition; resolves to `null` when it doesn't exist. */
export function useExhibitionDetail(id: string) {
  const api = useApi();
  const { locale } = useI18n();

  return useAsyncData(
    `exhibition-${id}`,
    async () => {
      try {
        const res = await api<{ data: ApiExhibition | null }>(`upcoming-event-tour/${id}`);
        return res.data ? toDetail(res.data) : null;
      } catch (err: unknown) {
        // A missing record is "not found", anything else is a real failure.
        if ((err as { statusCode?: number }).statusCode === 404) return null;
        throw err;
      }
    },
    { watch: [locale] }
  );
}
