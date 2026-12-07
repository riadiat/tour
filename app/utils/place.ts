/**
 * Pick the first value fit to show as a place name. The API sometimes puts a
 * Google Maps URL in `location` (e.g. exhibitions), which must never be
 * rendered as text — URLs are skipped so the next candidate (address, city…)
 * wins instead.
 */
export function placeLabel(...candidates: (string | null | undefined)[]): string {
  for (const c of candidates) {
    const v = c?.trim();
    if (v && !/^https?:\/\//i.test(v)) return v;
  }
  return "";
}
