/**
 * schema.org node builders for the detail pages. Each one only maps fields the
 * page actually shows; anything the API didn't send is left out rather than
 * guessed. Image/page URLs must already be absolute (see useAbsoluteUrl).
 */
import type { ExhibitionDetail } from "~/composables/useExhibitions";

type Abs = (value: string | null | undefined) => string | undefined;

/** Drop undefined/empty values so the JSON-LD stays minimal. */
function compact<T extends Record<string, unknown>>(node: T): T {
  return Object.fromEntries(
    Object.entries(node).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length))
  ) as T;
}

/**
 * Event for an exhibition / experience. Returns null without a start date:
 * `startDate` is required, and an Event without one is invalid markup.
 */
export function eventJsonLd(
  e: ExhibitionDetail & { bookUrl?: string },
  opts: { abs: Abs; url: string; description: string }
) {
  if (!e.startsAt) return null;
  const place = e.venue || e.city;
  return compact({
    "@type": "Event",
    name: e.title,
    description: opts.description || undefined,
    image: e.image ? [opts.abs(e.image)] : undefined,
    url: opts.url,
    startDate: e.startsAt,
    endDate: e.endsAt || undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: place
      ? compact({
          "@type": "Place",
          name: place,
          address: compact({ "@type": "PostalAddress", addressLocality: e.city || undefined, addressCountry: "SA" }),
        })
      : undefined,
    organizer: e.organizer?.name ? { "@type": "Organization", name: e.organizer.name } : undefined,
    isAccessibleForFree: e.price === 0 ? true : undefined,
    offers:
      e.price > 0
        ? { "@type": "Offer", price: e.price, priceCurrency: "SAR", url: e.bookUrl || opts.url }
        : undefined,
  });
}

export { compact as compactJsonLd };
