/**
 * Guide assignment requests (`/guide/assignments`) — tour companies asking the
 * signed-in guide to lead one of their tours.
 *
 * Endpoints (tours-website-frontend.md §6.2), guide-mode bare `{ data }`:
 *   GET  tours/guide/assignments
 *   POST tours/guide/assignments/{id}/accept
 *   POST tours/guide/assignments/{id}/decline   (no reason — backend §6)
 *
 * The item fields aren't documented yet (BACKEND_REQUESTS.md #24), so the
 * mapper below accepts the usual spellings and skips whatever is missing —
 * nothing is ever filled with sample values.
 */

import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

export type AssignmentStatus = "new" | "accepted" | "past" | "declined";

/** How close the reply deadline is — drives the countdown pill tone. */
export type AssignmentUrgency = "urgent" | "soon" | "normal";

export interface GuideAssignmentItem {
  id: string;
  status: AssignmentStatus;
  /** Backend's own status label when it sends one. */
  statusLabel: string;
  company: string;
  companyLogo: string | null;
  title: string;
  city: string;
  /** "Group of 12 women · BK-0418". */
  group: string;
  /** "Thursday 17 December · 8:00 AM – 4:00 PM". */
  when: string;
  date: string;
  time: string;
  bookingCode: string;
  travelers: number | null;
  meetingPoint: string;
  notes: string;
  fee: number | null;
  /** Reply countdown ("Reply closes in 20 hours"); only for new requests. */
  deadline: string;
  urgency: AssignmentUrgency;
}

export interface GuideAssignmentStats {
  newCount: number;
  upcomingAccepted: number;
  /** 0–100, or null when there is nothing to base it on. */
  acceptanceRate: number | null;
  /** Hours; only when the API reports it. */
  avgResponseHours: number | null;
}

/** Badge tone per state (CompanyStatusBadge). */
export function assignmentStatusTone(status: AssignmentStatus): BadgeTone {
  return ({ new: "accent", accepted: "teal", past: "neutral", declined: "danger" } as const)[status];
}

const NEW = ["new", "pending", "assigned", "awaiting", "waiting", "sent", "open"];
const ACCEPTED = ["accepted", "confirmed", "approved", "upcoming", "scheduled", "in_progress", "live"];
const PAST = ["completed", "done", "finished", "expired", "closed", "past"];
const DECLINED = ["declined", "rejected", "refused", "cancelled", "canceled", "apologized"];

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

function str(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

function num(...values: unknown[]): number | null {
  for (const v of values) {
    const n = typeof v === "string" ? Number(v.replace(/,/g, "")) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return null;
}

/** `{ value, label }` or a bare string → `[value, label]`. */
function statusOf(v: unknown): [string, string] {
  const o = obj(v);
  if (o) return [str(o.value, o.key, o.code).toLowerCase(), str(o.label, o.name)];
  return [str(v).toLowerCase(), ""];
}

/** The list may come as `data[]`, `data.data[]`, `data.items[]` or `data.assignments[]`. */
function listOf(res: unknown): { items: Raw[]; stats: Raw | null } {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  if (Array.isArray(data)) return { items: data as Raw[], stats: obj(root?.stats) ?? obj(obj(root?.meta)?.stats) };
  const d = obj(data);
  if (!d) return { items: [], stats: null };
  const items = [d.items, d.assignments, d.data].find(Array.isArray) as Raw[] | undefined;
  return { items: items ?? [], stats: obj(d.stats) ?? obj(d.summary) ?? obj(obj(d.meta)?.stats) };
}

export function useGuideAssignments() {
  const api = useApi();
  const { t, locale } = useI18n();

  const request = useAsyncData(
    () => `guide-assignments-${locale.value}`,
    () => api<unknown>("tours/guide/assignments"),
    { watch: [locale] }
  );

  const raw = computed(() => listOf(request.data.value));

  // Shared date formatting: Gregorian, Riyadh time, Latin digits.
  const fmt = (value: string, options: Intl.DateTimeFormatOptions) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", ...options });
  // Date-only values ("2026-12-17") carry no time of day.
  const timeOf = (v: string) => (/\d:\d/.test(v) ? fmt(v, { hour: "numeric", minute: "2-digit" }) : "");

  function countdown(deadline: string): { text: string; urgency: AssignmentUrgency } {
    const at = deadline ? new Date(deadline).getTime() : NaN;
    if (Number.isNaN(at)) return { text: "", urgency: "normal" };
    const hours = (at - Date.now()) / 3_600_000;
    if (hours <= 0) return { text: t("guide.assignments.deadline_passed"), urgency: "urgent" };
    const rtf = new Intl.RelativeTimeFormat(locale.value === "en" ? "en" : "ar", { numeric: "always" });
    const rel = hours < 48 ? rtf.format(Math.max(1, Math.round(hours)), "hour") : rtf.format(Math.round(hours / 24), "day");
    return {
      text: t("guide.assignments.deadline", { time: rel }),
      urgency: hours < 24 ? "urgent" : hours < 72 ? "soon" : "normal",
    };
  }

  function toItem(a: Raw): GuideAssignmentItem {
    const tour = obj(a.tour) ?? {};
    const company = obj(a.company) ?? obj(a.operator) ?? obj(tour.company) ?? {};
    const booking = obj(a.booking) ?? {};
    const city = obj(a.city) ?? obj(tour.city);

    const start = str(a.start, a.starts_at, a.start_at, a.date_from, a.date, tour.start, tour.date_from, tour.date);
    const end = str(a.end, a.ends_at, a.end_at, a.date_to, tour.end, tour.date_to);
    const deadlineAt = str(a.respond_by, a.reply_by, a.expires_at, a.deadline, a.response_deadline);

    const [code, label] = statusOf(a.status);
    const endsAt = new Date(end || start).getTime();
    const isOver = !Number.isNaN(endsAt) && endsAt < Date.now();
    const deadlinePassed = deadlineAt ? new Date(deadlineAt).getTime() < Date.now() : false;

    let status: AssignmentStatus = "new";
    if (DECLINED.includes(code)) status = "declined";
    else if (PAST.includes(code)) status = "past";
    else if (ACCEPTED.includes(code)) status = isOver ? "past" : "accepted";
    else if (NEW.includes(code) || !code) status = deadlinePassed || isOver ? "past" : "new";

    const travelers = num(a.travelers, a.travelers_count, a.participants, a.participants_count, a.group_size, booking.travelers);
    const groupLabel = str(a.group, a.group_label, a.audience, a.group_type_label, obj(a.group_type)?.label);
    const bookingCode = str(a.booking_code, a.reference, booking.code, booking.reference, a.code);
    const groupText = groupLabel || (travelers != null ? plural(t, "guide.next_tour.travelers", travelers) : "");

    const date = start ? fmt(start, { weekday: "long", day: "numeric", month: "long" }) : "";
    const from = timeOf(start);
    const to = timeOf(end);
    const time = from && to ? `${from} – ${to}` : from;

    const fee = num(a.fee, a.guide_fee, a.amount, a.wage, a.price, a.payout);
    const cd = status === "new" ? countdown(deadlineAt) : { text: "", urgency: "normal" as const };

    return {
      id: str(a.id, a.uuid),
      status,
      statusLabel: label,
      company: str(company.name, a.company_name, a.operator_name),
      companyLogo: str(company.logo, company.image, a.company_logo) || null,
      title: str(tour.title, tour.name, a.title, a.tour_title),
      city: str(obj(city)?.name, a.city_name, typeof a.city === "string" ? a.city : ""),
      group: [groupText, bookingCode].filter(Boolean).join(" · "),
      when: [date, time].filter(Boolean).join(" · "),
      date,
      time,
      bookingCode,
      travelers,
      meetingPoint: str(a.meeting_point, tour.meeting_point),
      notes: str(a.notes, a.note, a.description, a.message),
      fee,
      deadline: cd.text,
      urgency: cd.urgency,
    };
  }

  const items = computed(() => raw.value.items.map(toItem).filter((i) => i.id));

  const stats = computed<GuideAssignmentStats>(() => {
    const s = raw.value.stats ?? {};
    const list = items.value;
    const count = (st: AssignmentStatus) => list.filter((i) => i.status === st).length;
    const decided = list.length - count("new");
    const acceptedEver = count("accepted") + count("past");
    const rate = num(s.acceptance_rate, s.accept_rate);
    return {
      newCount: num(s.new, s.new_count, s.pending) ?? count("new"),
      upcomingAccepted: num(s.upcoming_accepted, s.accepted_upcoming, s.upcoming) ?? count("accepted"),
      // Fall back to the list itself: accepted (incl. completed) over decided.
      acceptanceRate: rate != null ? Math.round(rate <= 1 ? rate * 100 : rate) : decided > 0 ? Math.round((acceptedEver / decided) * 100) : null,
      avgResponseHours: num(s.avg_response_hours, s.average_response_hours),
    };
  });

  /** Accept or decline; refreshes this list and the sidebar/dashboard badges. */
  async function respond(id: string, action: "accept" | "decline") {
    await api(`tours/guide/assignments/${encodeURIComponent(id)}/${action}`, { method: "POST" });
    await Promise.all([request.refresh(), refreshNuxtData(`guide-dashboard-${locale.value}`)]);
  }

  return {
    items,
    stats,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
    respond,
  };
}
