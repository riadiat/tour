/**
 * BCP-47 tag for Intl date formatting in the active UI locale. `ar-SA` alone
 * may resolve to the Umm al-Qura (Hijri) calendar depending on the ICU build,
 * so the Gregorian calendar is pinned: month names come out as يناير، فبراير…
 * Latin digits are pinned too (`nu-latn`): `ar-SA` defaults to Arabic-Indic
 * digits (١١ ديسمبر ٢٠٢٦), while the rest of the site uses 0-9.
 */
export function dateLocaleTag(locale: string): string {
  return locale === "en" ? "en-US" : "ar-SA-u-ca-gregory-nu-latn";
}

/** Format an ISO date (or Date) as e.g. "21 ديسمبر 2026", in Riyadh time by default; "" for empty, input for invalid. */
export function formatDisplayDate(
  value: string | Date | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }
): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return typeof value === "string" ? value : "";
  // Riyadh time unless the caller picks a zone: the platform's dates and
  // deadlines are Saudi, and the viewer's own zone made the same deadline read
  // 5:45 pm for a customer in Cairo and 6:45 pm for the guide (QA 2026-12-09).
  // ISO strings with an offset are absolute instants, so this is exact.
  return new Intl.DateTimeFormat(dateLocaleTag(locale), { timeZone: EVENT_TIME_ZONE, ...options }).format(d);
}

/** "15 – 17 ديسمبر 2026" for a span, or formatDisplayDate(from) when `to` is missing, equal or invalid. */
export function formatDisplayDateRange(
  from: string | null | undefined,
  to: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }
): string {
  if (!from || !to || to === from) return formatDisplayDate(from, locale, options);
  const a = new Date(from);
  const b = new Date(to);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return formatDisplayDate(from, locale, options);
  return new Intl.DateTimeFormat(dateLocaleTag(locale), { timeZone: EVENT_TIME_ZONE, ...options }).formatRange(a, b);
}

/** Events happen in Saudi Arabia: show their dates/times in Riyadh time, not the viewer's. */
export const EVENT_TIME_ZONE = "Asia/Riyadh";
