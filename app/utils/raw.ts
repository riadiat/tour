/**
 * Defensive readers for API responses whose exact shape isn't documented yet
 * (the `company/*` dashboard endpoints). Each accepts several candidate field
 * names and returns the first usable one, so a renamed field degrades to an
 * empty cell instead of a crash.
 */
export type RawRecord = Record<string, unknown>;

export const rawObj = (v: unknown): RawRecord | null =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as RawRecord) : null;

/** First non-empty string (numbers are stringified). */
export function rawStr(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

/** First finite number ("1,200" and "4.8" strings included). */
export function rawNum(...values: unknown[]): number | null {
  for (const v of values) {
    const n = typeof v === "string" && v.trim() ? Number(v.replace(/,/g, "")) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return null;
}

/** `{ value, label }` or a bare string → `[lower-cased code, label]`. */
export function rawCode(v: unknown): [string, string] {
  const o = rawObj(v);
  if (o) return [rawStr(o.value, o.key, o.code, o.slug).toLowerCase(), rawStr(o.label, o.name, o.title)];
  return [rawStr(v).toLowerCase(), ""];
}

/** A localized `{ ar, en }` value, or a plain string. */
export function rawText(v: unknown, locale: string): string {
  const o = rawObj(v);
  if (o) return rawStr(o[locale], o.ar, o.en);
  return rawStr(v);
}

/**
 * A list response: items may be `data[]`, `data.data[]`, `data.items[]` or
 * `data.<key>[]`; stats may sit beside them as `stats` / `summary`.
 */
export function rawList(res: unknown, ...keys: string[]): { items: RawRecord[]; stats: RawRecord | null } {
  const root = rawObj(res);
  const data = root && "data" in root ? root.data : res;
  const rootStats = rawObj(root?.stats) ?? rawObj(root?.summary) ?? rawObj(rawObj(root?.meta)?.stats);
  if (Array.isArray(data)) return { items: data.filter((x) => rawObj(x)) as RawRecord[], stats: rootStats };
  const d = rawObj(data);
  if (!d) return { items: [], stats: rootStats };
  const items = [...keys.map((k) => d[k]), d.items, d.data].find(Array.isArray) as unknown[] | undefined;
  return {
    items: (items ?? []).filter((x) => rawObj(x)) as RawRecord[],
    stats: rawObj(d.stats) ?? rawObj(d.summary) ?? rawObj(d.totals) ?? rootStats,
  };
}

/** The `data` object of a single-resource response. */
export const rawData = (res: unknown): RawRecord => {
  const root = rawObj(res);
  return rawObj(root?.data) ?? root ?? {};
};

/** HTTP status of a failed `useAsyncData` request. */
export const rawStatus = (error: unknown): number | undefined =>
  (error as { statusCode?: number; status?: number } | null)?.statusCode ??
  (error as { status?: number } | null)?.status;

/** First letter of a name, for the round avatar. */
export const initialOf = (name: string) => name.trim().charAt(0);

/**
 * First API label that is real text. A dotted lower-case key such as
 * `enums.ticket_status.open` is an untranslated key the backend leaked (its
 * English strings are missing), so it is skipped and the caller falls back
 * to its own translation.
 */
export function rawLabel(...values: unknown[]): string {
  for (const v of values) {
    const s = rawStr(v);
    if (s && !/^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/.test(s)) return s;
  }
  return "";
}
