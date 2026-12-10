/**
 * Guide calendar & availability (`/guide/calendar`).
 *
 * Endpoints (tours-website-frontend.md §6), guide-mode bare `{ data }`:
 *   GET tours/guide/availability?month=YYYY-MM
 *   PUT tours/guide/availability { date, is_available }
 *
 * The GET response shape isn't documented (BACKEND_REQUESTS.md #19), so the
 * parser below accepts the usual layouts — a day list, a date-keyed object, or
 * separate `unavailable_dates[]` / `events[]` lists — and skips whatever is
 * missing. Nothing is filled with sample values.
 *
 * Weekly hours, booking preferences, closed-day reasons and calendar sync have
 * no endpoint yet; the page shows them as "coming soon".
 */

type Raw = Record<string, unknown>;

/** Event colour family, matching the design legend. */
export type CalendarEventKind = "own" | "company" | "offer" | "pending";

export interface CalendarEvent {
  kind: CalendarEventKind;
  /** City / tour title; empty when the API only sends a type. */
  title: string;
}

export interface CalendarDay {
  /** `YYYY-MM-DD`. */
  date: string;
  available: boolean;
  events: CalendarEvent[];
}

export type CalendarView = "day" | "week" | "month";

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const arr = (v: unknown): unknown[] | null => (Array.isArray(v) ? v : null);

function str(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

/** Normalise any date-ish value to `YYYY-MM-DD` (or "" when unusable). */
function isoDay(v: unknown): string {
  const s = str(v);
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
  return m ? m[1]! : "";
}

const OFF_STATUSES = ["unavailable", "off", "blocked", "closed", "busy", "holiday", "vacation"];

/** `is_available` / `available` / a status string → boolean (default: available). */
function readAvailable(r: Raw): boolean {
  for (const key of ["is_available", "available", "isAvailable"]) {
    const v = r[key];
    if (typeof v === "boolean") return v;
    if (v === 0 || v === 1) return v === 1;
  }
  const status = str(r.status, obj(r.status)?.value).toLowerCase();
  if (status) return !OFF_STATUSES.includes(status);
  return true;
}

function readKind(r: Raw): CalendarEventKind {
  const type = str(r.type, obj(r.type)?.value, r.kind, r.source, r.category).toLowerCase();
  const status = str(r.status, obj(r.status)?.value).toLowerCase();
  const waiting = ["new", "pending", "awaiting", "waiting", "assigned"].includes(status);
  if (type.includes("offer")) return waiting && !type.includes("sent") ? "pending" : "offer";
  if (type.includes("request")) return "pending";
  if (type.includes("assign") || type.includes("company")) return waiting ? "pending" : "company";
  return "own";
}

function readEvent(v: unknown): CalendarEvent | null {
  const r = obj(v);
  if (!r) return typeof v === "string" && v.trim() ? { kind: "own", title: v.trim() } : null;
  return {
    kind: readKind(r),
    title: str(r.city, obj(r.city)?.name, r.region, obj(r.region)?.name, r.title, r.name, r.label),
  };
}

const EVENT_LISTS = ["events", "items", "tours", "bookings", "assignments", "offers", "requests"];

function readEvents(r: Raw): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  for (const key of EVENT_LISTS) {
    for (const e of arr(r[key]) ?? []) {
      const ev = readEvent(e);
      if (ev) {
        // A list named after its type is a hint when the item has none.
        if (ev.kind === "own" && (key === "assignments" || key === "offers" || key === "requests")) {
          ev.kind = key === "assignments" ? "company" : key === "offers" ? "offer" : "pending";
        }
        out.push(ev);
      }
    }
  }
  return out;
}

/** Parse the availability payload into a date → day map. */
export function parseAvailability(payload: unknown): Map<string, CalendarDay> {
  const days = new Map<string, CalendarDay>();
  const touch = (date: string) => {
    let d = days.get(date);
    if (!d) days.set(date, (d = { date, available: true, events: [] }));
    return d;
  };

  const root = obj(payload) ?? {};
  const list = arr(payload) ?? arr(root.days) ?? arr(root.dates) ?? arr(root.calendar);

  if (list) {
    for (const item of list) {
      const r = obj(item);
      const date = isoDay(r ? r.date ?? r.day : item);
      if (!date) continue;
      const d = touch(date);
      if (r) {
        d.available = readAvailable(r);
        d.events.push(...readEvents(r));
      } else {
        // A bare date list is a list of closed days.
        d.available = false;
      }
    }
  } else {
    // Date-keyed object: { "2026-12-04": { is_available, events } | false }.
    for (const [key, value] of Object.entries(root)) {
      const date = isoDay(key);
      if (!date) continue;
      const d = touch(date);
      if (typeof value === "boolean") d.available = value;
      else if (obj(value)) {
        d.available = readAvailable(value as Raw);
        d.events.push(...readEvents(value as Raw));
      }
    }
  }

  for (const key of ["unavailable_dates", "unavailable", "blocked_dates", "closed_dates", "off_days"]) {
    for (const v of arr(root[key]) ?? []) {
      const date = isoDay(obj(v)?.date ?? v);
      if (date) touch(date).available = false;
    }
  }

  // Days booked by an accepted offer / confirmed tour: `booked_days[]` as bare
  // dates or `{ date, city?, title? }`. They hold the day like an own tour.
  for (const v of arr(root.booked_days) ?? []) {
    const r = obj(v);
    const date = isoDay(r ? r.date ?? r.start_date ?? r.day : v);
    if (!date) continue;
    const d = touch(date);
    if (!d.events.some((e) => e.kind === "own")) d.events.push(r ? { ...readEvent(r)!, kind: "own" } : { kind: "own", title: "" });
  }

  // Flat event lists carrying their own date.
  for (const key of EVENT_LISTS) {
    for (const v of arr(root[key]) ?? []) {
      const r = obj(v);
      const date = isoDay(r?.date ?? r?.start ?? r?.starts_at ?? r?.start_date);
      const ev = readEvent(v);
      if (date && ev) touch(date).events.push(ev);
    }
  }

  return days;
}

// ---- Date helpers (UTC so a date string never drifts across time zones) ----

export function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y!, (m ?? 1) - 1, d ?? 1));
}

export function addDays(iso: string, n: number): string {
  const d = fromIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

export function addMonths(iso: string, n: number): string {
  const d = fromIso(iso);
  return toIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)));
}

/** Today in the viewer's local calendar, as `YYYY-MM-DD`. */
export function todayIso(): string {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/** Sunday-first weeks covering `iso`'s month. */
export function monthWeeks(iso: string): string[][] {
  const first = fromIso(`${iso.slice(0, 7)}-01`);
  const start = addDays(toIso(first), -first.getUTCDay());
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const count = Math.ceil((first.getUTCDay() + daysInMonth) / 7);
  return Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i)));
}

/** The Sunday-first week containing `iso`. */
export function weekOf(iso: string): string[] {
  const start = addDays(iso, -fromIso(iso).getUTCDay());
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function useGuideCalendar() {
  const api = useApi();

  /** The day the view is anchored on; its month is the one fetched. */
  const focus = ref(todayIso());
  const month = computed(() => focus.value.slice(0, 7));

  const request = useAsyncData(
    () => `guide-availability-${month.value}`,
    async () => {
      const res = await api<{ data?: unknown } | unknown>("tours/guide/availability", { query: { month: month.value } });
      const data = obj(res) && "data" in (res as Raw) ? (res as Raw).data : res;
      return data ?? {};
    },
    { watch: [month] }
  );

  /**
   * Local overrides from PUTs the server hasn't echoed back yet, so a toggle
   * shows at once and survives the refresh that follows it.
   */
  const overrides = ref<Record<string, boolean>>({});

  const days = computed(() => {
    const map = parseAvailability(request.data.value);
    for (const [date, available] of Object.entries(overrides.value)) {
      const d = map.get(date);
      if (d) d.available = available;
      else map.set(date, { date, available, events: [] });
    }
    return map;
  });

  function dayOf(date: string): CalendarDay {
    return days.value.get(date) ?? { date, available: true, events: [] };
  }

  /** Closed days of the loaded month, oldest first. */
  const closedDays = computed(() =>
    [...days.value.values()]
      .filter((d) => !d.available && d.date.startsWith(month.value))
      .sort((a, b) => a.date.localeCompare(b.date))
  );

  /** Dates with a PUT in flight (cells show a busy state). */
  const saving = ref<Set<string>>(new Set());

  async function setAvailability(dates: string[], available: boolean) {
    const todo = dates.filter((d) => !saving.value.has(d));
    if (!todo.length) return;
    const before = Object.fromEntries(todo.map((d) => [d, dayOf(d).available]));
    todo.forEach((d) => saving.value.add(d));
    overrides.value = { ...overrides.value, ...Object.fromEntries(todo.map((d) => [d, available])) };
    try {
      for (const date of todo) {
        await api("tours/guide/availability", { method: "PUT", body: { date, is_available: available } });
      }
    } catch (e) {
      // Roll the optimistic change back; the caller surfaces the message.
      overrides.value = { ...overrides.value, ...before };
      throw e;
    } finally {
      todo.forEach((d) => saving.value.delete(d));
    }
  }

  return {
    focus,
    month,
    days,
    dayOf,
    closedDays,
    saving,
    setAvailability,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}
