import type { Paginated, TourReviewItem, TourReviewSummary } from "~/types";

/**
 * Public tour-guide profile (`/guides/[id]`), from the live API:
 *
 *   GET tours/guides/{id}          → the profile (404 when unknown / not approved)
 *   GET tours/guides/{id}/reviews  → paginated reviews + `summary { average, count }`
 *
 * Shapes below were checked against the live API (2026-12-07). Everything the
 * page shows comes from these responses; a `null` field hides its element.
 * Guide review *items* were empty when checked, so they're read with the same
 * fields as tour reviews (`rating`, `comment`, `created_at`, `user.name`) and
 * each one is optional in the template.
 */

export interface ApiGuideLicense {
  number: string;
  status: { value: string; label: string } | null;
  expires_at: string | null;
}

/** One private-guiding option (`booking.options[]`). */
export interface ApiGuideBookingOption {
  /** Tour id — booked through POST tours/{id}/bookings with is_private. */
  id: number;
  label: string;
  /** Whole-group price. */
  price: number | null;
  currency: string | null;
  max_people: number | null;
}

export interface ApiGuideTour {
  id: number;
  title: string;
  image: string | null;
  date_from: string | null;
  duration: string | null;
  location: string | null;
}

export interface ApiGuideProfile {
  id: number;
  name: string;
  headline: string | null;
  photo: string | null;
  experience_label: string | null;
  rating: number | null;
  reviews_count: number | null;
  license: ApiGuideLicense | null;
  about: string | null;
  specialties: { value: string; label: string }[];
  languages: string[];
  coverage_cities: string[];
  booking: { options: ApiGuideBookingOption[] } | null;
  tours: ApiGuideTour[];
}

export type GuideReviewsResponse = Paginated<TourReviewItem> & { summary?: TourReviewSummary };

export function useGuideProfile(id: MaybeRefOrGetter<string>) {
  const api = useApi();
  const { locale } = useI18n();

  // Unknown / unpublished guides answer 404: surface that as a real 404 page.
  const profile = useAsyncData(
    () => `guide-${toValue(id)}-${locale.value}`,
    async () => {
      try {
        const res = await api<{ data: ApiGuideProfile }>(`tours/guides/${toValue(id)}`);
        return res.data ?? null;
      } catch (err) {
        const status = (err as { status?: number; statusCode?: number })?.status
          ?? (err as { statusCode?: number })?.statusCode;
        if (status === 404) return null;
        throw err;
      }
    },
    { watch: [() => toValue(id), locale] }
  );

  // Reviews are secondary: a failure only hides the list.
  const reviews = useAsyncData(
    () => `guide-${toValue(id)}-reviews-${locale.value}`,
    () => api<GuideReviewsResponse>(`tours/guides/${toValue(id)}/reviews`).catch(() => null),
    { watch: [() => toValue(id), locale] }
  );

  return { profile, reviews };
}
