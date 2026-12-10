/**
 * Data for the tour-details page (`/tours/[id]`) — GET tours/{id} plus the
 * first page of GET tours/{id}/reviews. Everything shown comes from the API;
 * sections the payload leaves empty (stay / transport / meals / FAQs /
 * program…) are hidden by the view. `tour` is `null` when the tour can't be loaded
 * (the page turns that into a 404). Reusable UI labels live in i18n under
 * `tours.detail.*`.
 */
import type { CancellationPolicy } from "~/utils/cancellation";

export interface TourDateOption {
  id: string;
  /**
   * The departure the booking is for, as carried in the checkout URL
   * (`?departure=`): the API's departure id, or `"base"` for the tour's own
   * date (which the API returns with `id: null`).
   */
  departure: string;
  /** ISO start date of the departure (sent with the quote / booking). */
  date: string;
  /** Seats left on this departure; null ⇒ no seat limit. */
  remaining: number | null;
  /** Display range, e.g. "12 – 14 فبراير 2027". */
  label: string;
  /** Seats line, e.g. "6 مقاعد متبقية". */
  seats: string;
  /** Few seats left → render the scarcity accent. */
  scarce: boolean;
}

/** `?departure=` value for a departure: its id, or "base" for the tour's own date. */
export function departureKey(id: number | null | undefined): string {
  return id != null ? String(id) : "base";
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
  /** When the stop happens, e.g. "اليوم الأول · صباحًا". */
  day: string;
  /** Area / city of the stop. */
  area: string;
  /** Time spent there, e.g. "4 ساعات". */
  duration: string;
  /** What the visit includes ("تشمل الزيارة"). */
  includes: string[];
  desc: string;
  image: string;
  /** Google Maps link from the API (`places[].map_link`), if any. */
  mapLink?: string;
}

export interface TourReview {
  name: string;
  date: string;
  text: string;
  rating: number;
}

/** Booking the whole tour privately (`private_tour`): one price for the group. */
export interface TourPrivateOption {
  price: number;
  /** Largest group the private price covers; null ⇒ no stated limit. */
  maxPeople: number | null;
}

/** An optional gift from local brands, added to the booking (`gifts[]`). */
export interface TourGift {
  id: string;
  name: string;
  seller: string;
  price: number;
  image: string;
}

export interface TourFaq {
  q: string;
  a: string;
}

export interface TourDetail {
  id: string;
  title: string;
  subtitle: string;
  /** Tour category, e.g. { value: "shopping", label: "تسوق" }. */
  category: { value: string; label: string } | null;
  /** In-person / online. */
  attendance: { value: string; label: string } | null;
  /** gallery[0] is the hero (large) image; the rest are the thumbnail grid. */
  gallery: string[];
  totalPhotos: number;
  /** Saved to the signed-in visitor's favourites (`is_favorite`; false when signed out). */
  isFavorite: boolean;
  /** Per-person price, numeric so the booking card can compute totals. */
  price: number;
  /** Private-tour option; null when the tour is only sold per seat. */
  privateTour: TourPrivateOption | null;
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
  /** Google Maps link for the meeting point, if any. */
  meetingLink: string;
  /** The tour's policy as "when: refund" lines (or its summary when it has no tiers). */
  cancellation: string[];
  /** Days before the trip that a full refund is still possible; null = none. */
  freeCancellationDays: number | null;
  /** What travellers must bring / meet (ID, shoes…). */
  requirements: string[];
  /** Timed program lines, e.g. "17:30 بيت نصيف". */
  program: string[];
  stops: TourStop[];
  gifts: TourGift[];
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
  languages?: string[];
  license_number?: string | null;
  rating?: number | null;
  reviews_count?: number | null;
}
/** before_booking entries: plain strings or small objects. */
type ApiListItem = string | { name?: string; title?: string; label?: string; description?: string };
interface ApiTourDetail {
  id: number;
  title: string;
  is_favorite?: boolean;
  subtitle?: string | null;
  image: string;
  gallery?: string[];
  category?: { value: string; label: string } | null;
  attendance?: { value: string; label: string } | null;
  date_from?: string | null;
  duration?: string | null;
  seats?: { capacity: number | null; remaining: number | null } | null;
  destination?: string | null;
  location?: string | null;
  price?: number | string | null;
  date_to?: string | null;
  departures?: {
    id: number | null;
    date_from: string;
    date_to?: string | null;
    capacity?: number | null;
    seats_remaining?: number | null;
  }[];
  presenters?: { count: number; items: ApiPresenter[] };
  program?: { text?: string | null; days?: { title: string; details: string }[] } | null;
  before_booking?: {
    accommodation?: ApiListItem[];
    transport?: ApiListItem[];
    meals?: ApiListItem[];
  } | null;
  faqs?: { question?: string; answer?: string; q?: string; a?: string }[];
  rating?: { average: number | null; count: number };
  overview?: { description?: string; why_choose?: string[] };
  details?: { included?: string[]; excluded?: string[]; requirements?: string[] };
  places?: {
    id: number;
    location_name: string;
    image?: string | null;
    description?: string | null;
    day_label?: string | null;
    area?: string | null;
    duration?: string | null;
    map_link?: string | null;
    lat?: string | number | null;
    lng?: string | number | null;
    includes?: ApiListItem[];
  }[];
  private_tour?: { price?: number | string | null; max_people?: number | null } | null;
  /** Not served yet (see BACKEND_REQUESTS.md): optional gifts to add to a booking. */
  gifts?: {
    id: number | string;
    name: string;
    seller?: string | null;
    price: number | string;
    image?: string | null;
  }[];
  start_time?: string | null;
  meeting_point?: { name: string; map_link?: string | null } | null;
  /** Also carries `free_cancellation_days` and `tiers[]` (QA reply §16). */
  cancellation_policy?: CancellationPolicy | null;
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

  /** The policy's tiers as "when: refund" lines, else its one-line summary. */
  const cancellationLines = (policy: CancellationPolicy | null | undefined): string[] => {
    const rows = cancellationRows(policy, t);
    if (rows.length) return rows.map((r) => `${r.when}: ${r.refund}`);
    return policy?.summary ? [policy.summary] : [];
  };

  // The top of the detail page + its tabs in one request; reviews are paginated
  // so they come from their own endpoint (first page feeds the preview cards).
  const detailReq = useAsyncData<ApiTourDetail | null>(
    `tour-${id}`,
    async () => {
      try {
        return (await api<{ data: ApiTourDetail }>(`tours/${id}`)).data ?? null;
      } catch (err) {
        // Only a real 404 means "no such tour". Any other failure (timeout,
        // 5xx) must not become a 404, or crawlers would drop a live tour.
        const status = (err as { status?: number; statusCode?: number })?.status
          ?? (err as { statusCode?: number })?.statusCode;
        if (status === 404) return null;
        throw err;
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
    return formatDisplayDate(value, locale.value);
  }

  /** "6 seats left" / "Seats available" (null ⇒ no seat limit). */
  function seatsValue(remaining?: number | null) {
    return remaining == null
      ? t("tours.detail.seats_unlimited")
      : t("tours.detail.seats_value", { count: remaining }, remaining);
  }

  /** "15 ديسمبر 2026" or "15 – 17 ديسمبر 2026" for multi-day departures. */
  function formatRange(from: string, to?: string | null) {
    return formatDisplayDateRange(from, to, locale.value);
  }

  const itemText = (i: ApiListItem) =>
    typeof i === "string" ? i : [i.name || i.title || i.label, i.description].filter(Boolean).join(" — ");
  const list = (items?: ApiListItem[]) => (items ?? []).map(itemText).filter(Boolean);

  const detail = detailReq.data;
  const reviewsRes = reviewsReq.data;

  const tour = computed<TourDetail | null>(() => {
    const d = detail.value;
    if (!d) return null;

    // Cover image first, then the extra gallery shots (deduped).
    const gallery = [...new Set([d.image, ...(d.gallery ?? [])].filter(Boolean))] as string[];
    const presenter = d.presenters?.items?.[0];
    const meeting = [
      d.meeting_point?.name,
      d.start_time && t("tours.detail.start_time", { time: d.start_time }),
    ].filter(Boolean) as string[];

    // Every scheduled departure (the base date comes back with id null).
    const departures = d.departures?.length
      ? d.departures
      : d.date_from
        ? [{ id: null, date_from: d.date_from, date_to: d.date_to, seats_remaining: d.seats?.remaining }]
        : [];
    const rv = reviewsRes.value;

    return {
      id: String(d.id ?? id),
      title: d.title,
      subtitle: d.subtitle ?? "",
      category: d.category?.label ? d.category : null,
      attendance: d.attendance?.label ? d.attendance : null,
      gallery,
      totalPhotos: gallery.length,
      isFavorite: !!d.is_favorite,
      price: Number(d.price) || 0,
      privateTour:
        Number(d.private_tour?.price) > 0
          ? { price: Number(d.private_tour!.price), maxPeople: d.private_tour!.max_people ?? null }
          : null,
      facts: [
        // Reading order (start edge first): when, how long, seats, where.
        { key: "startDate" as const, value: formatRange(d.date_from ?? "", d.date_to) },
        { key: "duration" as const, value: d.duration ?? "" },
        { key: "seats" as const, value: seatsValue(d.seats?.remaining) },
        { key: "destination" as const, value: d.destination ?? d.location ?? "" },
      ].filter((f) => f.value),
      about: d.overview?.description ?? "",
      highlights: d.overview?.why_choose ?? [],
      dates: departures.map((dep, i) => ({
        id: dep.id != null ? String(dep.id) : `base-${i}`,
        departure: departureKey(dep.id),
        date: dep.date_from,
        remaining: dep.seats_remaining ?? null,
        label: formatRange(dep.date_from, dep.date_to),
        seats: seatsValue(dep.seats_remaining),
        scarce: dep.seats_remaining != null && dep.seats_remaining <= 6,
      })),
      guide: presenter
        ? {
            name: presenter.name,
            meta: [presenter.title || presenter.city, presenter.languages?.join("، ")]
              .filter(Boolean)
              .join(" · "),
            rating: presenter.rating ?? d.rating?.average ?? 0,
            reviews: presenter.reviews_count ?? d.rating?.count ?? 0,
            license: presenter.license_number ?? "",
            image: presenter.photo || "",
          }
        : null,
      stay: list(d.before_booking?.accommodation),
      transport: list(d.before_booking?.transport),
      meals: list(d.before_booking?.meals),
      faqs: (d.faqs ?? [])
        .map((f) => ({ q: f.question ?? f.q ?? "", a: f.answer ?? f.a ?? "" }))
        .filter((f) => f.q),
      // `program.days` is split on ":" server-side (17 / "00 التجمع…"), so the
      // raw text lines are the reliable source.
      program: (d.program?.text ?? "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      requirements: d.details?.requirements ?? [],
      includes: d.details?.included ?? [],
      excludes: d.details?.excluded ?? [],
      meeting,
      meetingLink: d.meeting_point?.map_link ?? "",
      cancellation: cancellationLines(d.cancellation_policy),
      freeCancellationDays: d.cancellation_policy?.free_cancellation_days ?? null,
      stops: (d.places ?? []).map((p) => ({
        title: p.location_name,
        day: p.day_label ?? "",
        area: p.area ?? "",
        duration: p.duration ?? "",
        includes: list(p.includes),
        desc: p.description ?? "",
        image: p.image ?? "",
        mapLink:
          p.map_link ||
          (p.lat != null && p.lng != null ? `https://www.google.com/maps?q=${p.lat},${p.lng}` : ""),
      })),
      gifts: (d.gifts ?? [])
        .map((g) => ({
          id: String(g.id),
          name: g.name,
          seller: g.seller ?? "",
          price: Number(g.price) || 0,
          image: g.image ?? "",
        }))
        .filter((g) => g.name),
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

  return { tour, ready, error: detailReq.error };
}
