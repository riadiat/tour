import type { TourReviewItem, TourReviewSummary } from "~/types";

export interface TourReviewPayload {
  rating: number;
  comment?: string | null;
}

/**
 * "Rate the service" — POST /api/v1/tours/{id}/reviews (bearer token).
 *
 * One review per user: posting again edits the previous one (200 vs 201).
 * Only travellers with a paid (`confirmed`) booking may rate, and only once the
 * tour has started — otherwise the API answers 403 `not_booked` or 422
 * `tour_not_started`, and the collection asks us to show its `message`.
 *
 * On success we refresh the tour + reviews `useAsyncData` keys owned by
 * `useTourDetail()` so the score, count and list update in place.
 */
export function useTourReview(tourId: string) {
  const api = useApi();
  const pending = ref(false);
  const error = ref<string | null>(null);
  const success = ref(false);

  async function submit(payload: TourReviewPayload) {
    pending.value = true;
    error.value = null;
    success.value = false;
    try {
      await api<{ data: TourReviewItem; summary: TourReviewSummary }>(
        `tours/${tourId}/reviews`,
        { method: "POST", body: { rating: payload.rating, comment: payload.comment || null } }
      );
      success.value = true;
      await refreshNuxtData([`tour-${tourId}-reviews`, `tour-${tourId}`]);
      return true;
    } catch (e: unknown) {
      const data = (e as { data?: { message?: string; errors?: Record<string, string[]> } })
        ?.data;
      error.value =
        data?.message || Object.values(data?.errors ?? {})[0]?.[0] || null;
      if (!error.value) error.value = "generic";
      return false;
    } finally {
      pending.value = false;
    }
  }

  return { submit, pending, error, success };
}
