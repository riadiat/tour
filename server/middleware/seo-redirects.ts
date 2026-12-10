/**
 * Collapse duplicate URL variants onto the canonical one with a 301, so search
 * engines see a single URL per page (matching the <link rel="canonical">):
 *
 *   /tours/        → /tours          (no trailing slash, except the root)
 *   /ar, /ar/tours → /, /tours       (Arabic is the unprefixed default locale)
 *
 * Only page navigations are touched: API, Nuxt internals and files pass through.
 */
export default defineEventHandler((event) => {
  const method = event.method;
  if (method !== "GET" && method !== "HEAD") return;

  const [path = "/", query] = event.path.split(/\?(.*)/s, 2) as [string, string?];
  if (/^\/(api|_|__)/.test(path) || /\.[a-z0-9]{2,5}$/i.test(path)) return;

  let target = path;
  if (/^\/ar(\/|$)/.test(target)) target = target.slice(3) || "/";
  if (target.length > 1) target = target.replace(/\/+$/, "") || "/";
  if (target === path) return;
  // "//evil.com/" must never become a protocol-relative Location.
  target = target.replace(/^\/{2,}/, "/");

  return sendRedirect(event, query ? `${target}?${query}` : target, 301);
});
