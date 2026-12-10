import type { GuideReviewsResponse } from "~/composables/useGuideProfile";

/**
 * Reviews of the signed-in guide (`/guide/reviews`).
 *
 *   GET tours/guide/reviews?per_page=&page= 🔒 (backend reply 2026-12-09b §2.1)
 *     Same shape as the public `GET tours/guides/{id}/reviews`:
 *     data[] { id, rating, comment, created_at, user { name, image } },
 *     meta (pagination), summary { average, count }.
 *     `per_page` 1–50 (default 15). Reviews hidden by the admin aren't listed.
 *
 * Until the endpoint is deployed it answers 404: `unavailable` turns true and
 * the page says "coming soon" instead of an error.
 */
export const GUIDE_REVIEWS_PER_PAGE = 15;

export interface GuideOwnReview {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
}

export function useGuideReviews() {
  const api = useApi();
  const { locale } = useI18n();
  const page = ref(1);

  const request = useAsyncData(
    () => `guide-own-reviews-${locale.value}-${page.value}`,
    async () => {
      try {
        const res = await api<GuideReviewsResponse>("tours/guide/reviews", {
          query: { per_page: GUIDE_REVIEWS_PER_PAGE, page: page.value },
        });
        return { unavailable: false, res };
      } catch (e) {
        if (parseAuthError(e).status === 404) return { unavailable: true, res: null };
        throw e;
      }
    },
    { watch: [page, locale] }
  );

  const res = computed(() => request.data.value?.res ?? null);

  const reviews = computed<GuideOwnReview[]>(() =>
    (res.value?.data ?? []).map((r) => ({
      id: String(r.id),
      name: r.user?.name ?? "",
      avatar: r.user?.image ?? "",
      rating: Number(r.rating) || 0,
      comment: r.comment ?? "",
      date: r.created_at
        ? formatDisplayDate(r.created_at, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" })
        : "",
    }))
  );

  return {
    page,
    lastPage: computed(() => res.value?.meta?.last_page ?? 1),
    total: computed(() => res.value?.meta?.total ?? res.value?.summary?.count ?? reviews.value.length),
    average: computed(() => {
      const a = res.value?.summary?.average;
      return a == null ? null : Number(a);
    }),
    reviews,
    unavailable: computed(() => request.data.value?.unavailable === true),
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}
