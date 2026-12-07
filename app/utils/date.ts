/**
 * BCP-47 tag for Intl date formatting in the active UI locale. `ar-SA` alone
 * may resolve to the Umm al-Qura (Hijri) calendar depending on the ICU build,
 * so the Gregorian calendar is pinned: month names come out as يناير، فبراير…
 */
export function dateLocaleTag(locale: string): string {
  return locale === "en" ? "en-US" : "ar-SA-u-ca-gregory";
}

/** Format an ISO date (or Date) as e.g. "21 ديسمبر 2026"; "" for empty, input for invalid. */
export function formatDisplayDate(
  value: string | Date | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }
): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return typeof value === "string" ? value : "";
  return new Intl.DateTimeFormat(dateLocaleTag(locale), options).format(d);
}

/** Events happen in Saudi Arabia: show their dates/times in Riyadh time, not the viewer's. */
export const EVENT_TIME_ZONE = "Asia/Riyadh";
