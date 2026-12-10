/**
 * SEO rules shared by nuxt.config (robots.txt, sitemap), the Vue app (canonical,
 * hreflang, meta) and the Nitro server (sitemap sources, redirects), so the
 * three can't drift apart. Auto-imported in app/ and server/ (shared/utils).
 */

/** Production origin. Override per environment with NUXT_SITE_URL. */
export const SITE_URL_DEFAULT = "https://jawlat.riadiat.sa";

/**
 * Signed-in, transactional or one-off sections that must never be indexed.
 * Matched as whole path segments, so "/guide" (the guide dashboard) does not
 * swallow the public "/guides" profiles.
 */
export const PRIVATE_PATH_PREFIXES = [
  "/company",
  "/guide",
  "/profile",
  "/checkout",
  "/payment",
  "/login",
  "/register",
  "/forgot-password",
  "/auth",
] as const;

/** Non-default locale prefixes (Arabic is the unprefixed default). */
const LOCALE_PREFIX = /^\/en(?=\/|$)/;

/** "/en/tours/6" → "/tours/6"; "/en" → "/". */
export function stripLocalePrefix(path: string): string {
  return path.replace(LOCALE_PREFIX, "") || "/";
}

/** True for pages that must carry noindex and stay out of the sitemap. */
export function isPrivatePath(path: string): boolean {
  const p = stripLocalePrefix(path.split(/[?#]/)[0] || "/");
  if (PRIVATE_PATH_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}/`))) return true;
  // Post-purchase confirmation of a paid city guide.
  return /^\/cities\/[^/]+\/guide\/success\/?$/.test(p);
}

/**
 * robots.txt Disallow lines for the private sections. robots.txt matches by
 * prefix, so each section is written as "/x$" + "/x/" — a bare "/guide" would
 * also block the public "/guides/:id" profiles. The robots module adds the
 * /en-prefixed copies itself.
 */
export function robotsDisallowRules(): string[] {
  return [
    ...PRIVATE_PATH_PREFIXES.flatMap((p) => [`${p}$`, `${p}/`]),
    "/cities/*/guide/success",
  ];
}

/** Collapse whitespace, drop HTML tags and decode the common entities. */
export function plainText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

/** Trim to `max` characters on a word boundary, adding an ellipsis. */
export function truncateText(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,،.؛:;\-–—]+$/, "")}…`;
}

/**
 * Whether `text` is written in the page's language. The API falls back to
 * Arabic for fields it has no English for (e.g. a tour's description), and an
 * Arabic snippet under an English title/URL is a mismatched result, so English
 * pages reject text that is mostly Arabic script (and vice versa).
 */
export function isInLocale(text: string, locale: string): boolean {
  const arabic = (text.match(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  if (!arabic && !latin) return true;
  return locale === "ar" ? arabic >= latin : latin > arabic;
}

/**
 * First candidate that has text in the page's language, cleaned and trimmed
 * for a meta description. Returns "" when none qualifies.
 */
export function pickDescription(candidates: unknown[], locale: string, max = 160): string {
  for (const c of candidates) {
    const text = plainText(c);
    if (text.length >= 20 && isInLocale(text, locale)) return truncateText(text, max);
  }
  return "";
}

/** JSON-LD safe to inline in a <script>: no "</script>" break-out. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
