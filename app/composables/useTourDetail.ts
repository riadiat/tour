/**
 * Data for the tour-details page (`/tours/[id]`) — GET tours/{id} plus the
 * first page of GET tours/{id}/reviews. Everything shown comes from the API;
 * sections the payload doesn't carry (stay / transport / meals / FAQs) are
 * empty and hidden by the view. `tour` is `null` when the tour can't be loaded
 * (the page turns that into a 404). Reusable UI labels live in i18n under
 * `tours.detail.*`.
 */

export interface TourDateOption {
  id: string;
  /** Display range, e.g. "12 – 14 فبراير 2027". */
  label: string;
  /** Seats line, e.g. "6 مقاعد متبقية". */
  seats: string;
  /** Few seats left → render the scarcity accent. */
  scarce: boolean;
}

export interface TourFact {
  key: "destination" | "seats" | "duration" | "startDate";
  value: string;
}

export interface TourGuide {
  name: string;
  meta: string;
  rating: number;
  reviews: number;
  license: string;
  image: string;
}

export interface TourStop {
  title: string;
  /** Short chips, e.g. "اليوم الأول". */
  tags: string[];
  desc: string;
  image: string;
}

export interface TourReview {
  name: string;
  date: string;
  text: string;
  rating: number;
}

export interface TourFaq {
  q: string;
  a: string;
}

export interface TourDetail {
  id: string;
  title: string;
  subtitle: string;
  /** gallery[0] is the hero (large) image; the rest are the thumbnail grid. */
  gallery: string[];
  totalPhotos: number;
  /** Per-person price, numeric so the booking card can compute totals. */
  price: number;
  facts: TourFact[];
  about: string;
  highlights: string[];
  dates: TourDateOption[];
  guide: TourGuide | null;
  stay: string[];
  transport: string[];
  meals: string[];
  includes: string[];
  excludes: string[];
  meeting: string[];
  cancellation: string[];
  stops: TourStop[];
  reviews: { average: number; count: number; items: TourReview[] };
  faqs: TourFaq[];
}

/* ── GET tours/{id} + /reviews response shapes ─────────────────────────────
 * The live payload is richer than this page renders; we map the parts the
 * detail view shows.
 * ------------------------------------------------------------------------- */
interface ApiPresenter {
  id: number;
  user_id?: number;
  name: string;
  title?: string | null;
  city?: string | null;
  photo: string;
}
interface ApiTourDetail {
  id: number;
  title: string;
  subtitle?: string | null;
  image: string;
  gallery?: string[];
  date_from?: string | null;
  duration?: string | null;
  seats?: { capacity: number | null; remaining: number | null } | null;
  destination?: string | null;
  location?: string | null;
  price?: number | string | null;
  presenters?: { count: number; items: ApiPresenter[] };
  rating?: { average: number | null; count: number };
  overview?: { description?: string; why_choose?: string[] };
  details?: { included?: string[]; excluded?: string[]; requirements?: string[] };
  places?: {
    id: number;
    location_name: string;
    image: string;
    description?: string | null;
    map_link?: string | null;
  }[];
  start_time?: string | null;
  meeting_point?: { name: string; map_link?: string | null } | null;
  cancellation_policy?: { value: string; label: string; summary?: string } | null;
  bookable?: boolean;
}
interface ApiReviewItem {
  id: number;
  rating: number;
  comment?: string | null;
  created_at: string;
  user?: { id: number; name: string; image?: string | null };
}
interface ApiReviewsResponse {
  data: ApiReviewItem[];
  summary?: { average: number | null; count: number; distribution?: Record<string, number> };
}

export function useTourDetail(id: string) {
  const api = useApi();
  const { t, locale } = useI18n();

  // The top of the detail page + its tabs in one request; reviews are paginated
  // so they come from their own endpoint (first page feeds the preview cards).
  const detailReq = useAsyncData<ApiTourDetail | null>(
    `tour-${id}`,
    async () => {
      try {
        return (await api<{ data: ApiTourDetail }>(`tours/${id}`)).data ?? null;
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );

  const reviewsReq = useAsyncData<ApiReviewsResponse | null>(
    `tour-${id}-reviews`,
    async () => {
      try {
        return await api<ApiReviewsResponse>(`tours/${id}/reviews`, {
          params: { per_page: 4 },
        });
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );

  /** Render an ISO date in the active locale; pass through anything else. */
  function formatDate(value?: string | null) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  }

  /** "6 seats left" / "Seats available" (null ⇒ no seat limit). */
  function seatsValue(remaining?: number | null) {
    return remaining == null
      ? t("tours.detail.seats_unlimited")
      : t("tours.detail.seats_value", { count: remaining });
  }

  const detail = detailReq.data;
  const reviewsRes = reviewsReq.data;

  const tour = computed<TourDetail | null>(() => {
    const d = detail.value;
    if (!d) return null;

    const gallery = (d.gallery?.length ? d.gallery : [d.image]).filter(Boolean) as string[];
    const presenter = d.presenters?.items?.[0];
    const meeting = [d.meeting_point?.name, d.start_time].filter(Boolean) as string[];
    const rv = reviewsRes.value;

    return {
      id: String(d.id ?? id),
      title: d.title,
      subtitle: d.subtitle ?? "",
      gallery,
      totalPhotos: gallery.length,
      price: Number(d.price) || 0,
      facts: [
        { key: "destination" as const, value: d.destination ?? d.location ?? "" },
        { key: "seats" as const, value: seatsValue(d.seats?.remaining) },
        { key: "duration" as const, value: d.duration ?? "" },
        { key: "startDate" as const, value: formatDate(d.date_from) },
      ].filter((f) => f.value),
      about: d.overview?.description ?? "",
      highlights: d.overview?.why_choose ?? [],
      dates: d.date_from
        ? [
            {
              id: "api",
              label: formatDate(d.date_from),
              seats: seatsValue(d.seats?.remaining),
              scarce: d.seats?.remaining != null && d.seats.remaining <= 6,
            },
          ]
        : [],
      guide: presenter
        ? {
            name: presenter.name,
            meta: presenter.title || presenter.city || "",
            rating: d.rating?.average ?? 0,
            reviews: d.rating?.count ?? 0,
            license: "",
            image: presenter.photo || "",
          }
        : null,
      // Not in the tours/{id} payload — the view hides empty sections.
      stay: [],
      transport: [],
      meals: [],
      faqs: [],
      includes: d.details?.included ?? [],
      excludes: d.details?.excluded ?? [],
      meeting,
      cancellation: d.cancellation_policy?.summary ? [d.cancellation_policy.summary] : [],
      stops: (d.places ?? []).map((p) => ({
        title: p.location_name,
        tags: [],
        desc: p.description ?? "",
        image: p.image,
      })),
      reviews: {
        average: rv?.summary?.average ?? d.rating?.average ?? 0,
        count: rv?.summary?.count ?? d.rating?.count ?? 0,
        items: (rv?.data ?? []).map((r) => ({
          name: r.user?.name ?? "",
          date: r.created_at,
          text: r.comment ?? "",
          rating: r.rating,
        })),
      },
    };
  });

  /** Resolves once both requests settle (await it in the page's setup). */
  const ready = Promise.all([detailReq, reviewsReq]).then(() => undefined);

  return { tour, ready };
}
