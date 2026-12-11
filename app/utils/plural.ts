/**
 * Counted nouns ("طفل واحد", "3 بالغين", "11 طفلاً" / "1 child", "2 children").
 *
 * Arabic has six plural forms (zero | one | two | few 3–10 | many 11–99 |
 * other 100+); i18n/i18n.config.ts maps Intl.PluralRules("ar") onto the
 * pipe-separated choices of a message, English uses "one | other". The count
 * must be passed as the plural argument too, or every count gets one form:
 * always call through here instead of t(key, { n }).
 */
type Translate = (key: string, named: Record<string, unknown>, plural: number) => string;

/** `key` with `{n}` / `{count}` set to `n`, in the plural form for `n`. */
export function plural(t: Translate, key: string, n: number, named: Record<string, unknown> = {}): string {
  return t(key, { n, count: n, ...named }, n);
}

/** "3 بالغين · طفل واحد" / "3 adults · 1 child"; the children part only when there are some. */
export function partyLabel(t: Translate, adults: number, children?: number | null): string {
  const parts = [plural(t, "count.adults", adults)];
  if (children) parts.push(plural(t, "count.children", children));
  return parts.join(" · ");
}
