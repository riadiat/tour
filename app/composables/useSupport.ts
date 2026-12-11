/**
 * Jawlat support tickets: one set of paths for the visitor, the guide and the
 * company (backend note 2026-12-10, `jawlat-support-frontend-2026-12-10.md`).
 * The server picks the account type from the token, so the client never
 * sends it; `user/support/*` stays Riyadiat-only.
 *
 *   GET  tours/support/categories            → data[] { key, label, description,
 *                                               requires_reference, issue_types[] }
 *                                               meta.account_type { value, label }
 *   GET  tours/support/related-items?category=&q=  → data[] { type, id, reference, title, date }
 *   GET  tours/support/tickets?status=&category=&q=&page=&per_page=
 *                                             → data[] ticket (no messages),
 *                                               meta { …pagination, counts{open,pending,answered,closed} }
 *   POST tours/support/tickets               multipart { category, issue_type, subject (5–120),
 *                                               message (10–5000), related_type?, related_id?,
 *                                               attachments[] ≤ 5 × 10MB jpg/png/webp/pdf,
 *                                               contact_method? } → 201 ticket · 422 · 429
 *   GET  tours/support/tickets/{id}          ticket + messages (marks support replies read)
 *   POST tours/support/tickets/{id}/messages → 201 · 409 ticket_closed · 429
 *   POST tours/support/tickets/{id}/close    → 200 (idempotent)
 *   POST tours/support/tickets/{id}/reopen   → 200 · 409 reopen_window_passed (7 days)
 *   POST tours/support/tickets/{id}/rating   { score 1–5, comment? } → 200 · 409 ticket_not_closed | already_rated
 *   GET  tours/support/unread-count          → { unread }
 *
 * Someone else's ticket (or a Riyadiat one) is always 404. Dates are ISO 8601
 * at +03:00; labels come in the request language. Attachment URLs are signed
 * for 30 minutes and then 403: refetch the ticket for fresh ones.
 */
import type { BadgeTone } from "~/types/company";

type Raw = RawRecord;

const BASE = "tours/support/tickets";

/* ---------------------------------------------------------------- Types */

export const TICKET_STATUSES = ["open", "pending", "answered", "closed"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketFilter = "all" | TicketStatus;
export type TicketCounts = Record<TicketStatus, number>;

/** Which dashboard hosts the help desk; only used to build links to related items. */
export type SupportArea = "visitor" | "guide" | "company";

// Type aliases (not interfaces) so they fit AppSelect's `Record<string, unknown>` items.
export type SupportIssueType = { key: string; label: string };

export type SupportCategory = {
  key: string;
  label: string;
  description: string;
  /** `booking` | `trip_request` | `tour`, or null when no item is linked. */
  requiresReference: string | null;
  issueTypes: SupportIssueType[];
};

export type RelatedItem = {
  type: string;
  id: string;
  reference: string;
  title: string;
  /** Display date, or "". */
  date: string;
  /** "BK-… · جولة المصمك · 11 ديسمبر" for a select option. */
  label: string;
};

export interface TicketAttachment {
  id: string;
  name: string;
  url: string;
  mime: string;
  sizeKb: number | null;
}

export interface TicketMessage {
  id: string;
  body: string;
  date: string;
  /** Written by the support team (shown on the other side). */
  staff: boolean;
  author: string;
  attachments: TicketAttachment[];
}

export interface HelpTicket {
  id: string;
  /** `T-2026-0004`. */
  number: string;
  subject: string;
  status: TicketStatus;
  statusLabel: string;
  category: string;
  issueType: string;
  related: RelatedItem | null;
  unread: number;
  lastReplyFrom: "user" | "support" | "";
  /** Last activity, for the list. */
  date: string;
  createdAt: string;
  closedAt: string;
  rating: { score: number; comment: string } | null;
  canReply: boolean;
  canClose: boolean;
  canReopen: boolean;
  canRate: boolean;
}

export interface TicketDetail extends HelpTicket {
  messages: TicketMessage[];
  /** `Date.now()` when fetched: attachment links expire 30 minutes later. */
  loadedAt: number;
}

export interface NewTicket {
  category: string;
  issueType: string;
  subject: string;
  message: string;
  relatedType?: string | null;
  relatedId?: string | null;
  contactMethod?: string;
  files: File[];
}

/* ------------------------------------------------------------ Constants */

export const MAX_TICKET_FILES = 5;
export const MAX_TICKET_FILE_MB = 10;
export const TICKET_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const TICKET_FILE_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf";
export const CONTACT_METHODS = ["in_app", "email", "whatsapp"] as const;
/** Refetch a ticket before opening an attachment once its links may have expired (30 min, minus slack). */
export const ATTACHMENT_TTL_MS = 25 * 60 * 1000;

export const TICKET_SUBJECT = { min: 5, max: 120 };
export const TICKET_MESSAGE = { min: 10, max: 5000 };

export function ticketTone(status: TicketStatus): BadgeTone {
  return ({ open: "info", pending: "accent", answered: "success", closed: "neutral" } as const)[status];
}

/** Link to a ticket's related item, built from `type` + `id` (the API sends no URL). */
export function relatedItemPath(area: SupportArea, item: Pick<RelatedItem, "type" | "id">): string | null {
  const id = encodeURIComponent(item.id);
  const paths: Record<SupportArea, Record<string, string>> = {
    company: { booking: `/company/bookings/${id}`, trip_request: `/company/requests/${id}/offer`, tour: "/company/tours" },
    guide: { booking: "/guide/calendar", trip_request: `/guide/requests/${id}`, tour: "/guide/tours" },
    visitor: { booking: "/profile", trip_request: "/profile?section=requests" },
  };
  return paths[area][item.type] ?? null;
}

/**
 * A failed support request: field errors (422), the 409 `reason`, and the
 * seconds to wait on a 429 (`data.retry_after`).
 */
export function supportError(e: unknown) {
  const parsed = parseAuthError(e);
  const body = rawObj((e as { data?: unknown } | null)?.data);
  const retryAfter = rawNum(rawObj(body?.data)?.retry_after, body?.retry_after);
  return { ...parsed, retryAfter: parsed.status === 429 ? Math.max(1, Math.ceil(retryAfter ?? 60)) : null };
}

/** "Too many requests, try again in N minutes" for a 429. */
export function useRetryMessage() {
  const { t } = useI18n();
  return (seconds: number) =>
    seconds < 60
      ? t("support.errors.rate_limited_s", { n: seconds })
      : plural(t, "support.errors.rate_limited_m", Math.ceil(seconds / 60));
}

/* ------------------------------------------------------------- Parsers */

const isStatus = (v: string): v is TicketStatus => (TICKET_STATUSES as readonly string[]).includes(v);
const bool = (v: unknown) => v === true || v === 1 || v === "1";

/* ---------------------------------------------------------- Composable */

/**
 * The help desk for one page: the ticket list (filter tabs, search, pages),
 * the new-ticket lookups and every ticket action. Owned by `SupportCenter`.
 */
export function useSupport() {
  const api = useApi();
  const { t, locale } = useI18n();

  const fmtDate = (value: string, withTime = false) =>
    formatDisplayDate(value, locale.value, {
      day: "numeric",
      month: "long",
      numberingSystem: "latn",
      ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    });

  function relatedOf(v: unknown): RelatedItem | null {
    const x = rawObj(v);
    if (!x) return null;
    const type = rawStr(x.type);
    const id = rawStr(x.id);
    if (!type || !id) return null;
    const reference = rawStr(x.reference);
    const title = rawStr(x.title);
    const date = rawStr(x.date) ? fmtDate(rawStr(x.date)) : "";
    return { type, id, reference, title, date, label: [reference, title, date].filter(Boolean).join(" · ") || `#${id}` };
  }

  function ticketOf(x: Raw): HelpTicket {
    const s = rawObj(x.status);
    const code = rawStr(s?.value, x.status).toLowerCase();
    const status: TicketStatus = isStatus(code) ? code : "open";
    const rating = rawObj(x.rating);
    const score = rawNum(rating?.score, x.rating);
    const from = rawStr(x.last_reply_from);
    const at = rawStr(x.last_reply_at, x.created_at);
    return {
      id: rawStr(x.id),
      number: rawStr(x.number),
      subject: rawStr(x.subject),
      status,
      statusLabel: rawLabel(s?.label) || t(`support.status.${status}`),
      category: rawLabel(rawObj(x.category)?.label),
      issueType: rawLabel(rawObj(x.issue_type)?.label),
      related: relatedOf(x.related),
      unread: rawNum(x.unread_count) ?? 0,
      lastReplyFrom: from === "user" || from === "support" ? from : "",
      date: at ? fmtDate(at) : "",
      createdAt: rawStr(x.created_at) ? fmtDate(rawStr(x.created_at), true) : "",
      closedAt: rawStr(x.closed_at) ? fmtDate(rawStr(x.closed_at)) : "",
      rating: score ? { score, comment: rawStr(rating?.comment) } : null,
      canReply: bool(x.can_reply),
      canClose: bool(x.can_close),
      canReopen: bool(x.can_reopen),
      canRate: bool(x.can_rate),
    };
  }

  function messageOf(m: Raw, i: number): TicketMessage {
    const at = rawStr(m.created_at);
    const files = (Array.isArray(m.attachments) ? m.attachments : []) as unknown[];
    return {
      id: rawStr(m.id) || String(i),
      body: rawStr(m.body),
      date: at ? fmtDate(at, true) : "",
      staff: rawStr(m.from) === "support",
      author: rawStr(rawObj(m.author)?.name),
      attachments: files
        .map(rawObj)
        .filter((f): f is Raw => !!f && !!rawStr(f.url))
        .map((f, k) => ({
          id: rawStr(f.id) || String(k),
          name: rawStr(f.name) || t("support.thread.attachment"),
          url: rawStr(f.url),
          mime: rawStr(f.mime),
          sizeKb: rawNum(f.size_kb),
        })),
    };
  }

  function detailOf(res: unknown): TicketDetail | null {
    const d = rawData(res);
    if (!rawStr(d.id)) return null;
    const messages = (Array.isArray(d.messages) ? d.messages : []) as unknown[];
    return {
      ...ticketOf(d),
      messages: messages
        .map(rawObj)
        .filter((m): m is Raw => !!m)
        .map(messageOf)
        .filter((m) => m.body || m.attachments.length),
      loadedAt: Date.now(),
    };
  }

  /* ---------------------------------------------------------- List */

  const filter = ref<TicketFilter>("all");
  const search = ref("");
  const page = ref(1);
  const PER_PAGE = 10;

  // A new filter or search starts at page 1.
  watch([filter, search], () => (page.value = 1));

  const listRequest = useAsyncData(
    () => `support-tickets-${locale.value}-${filter.value}-${search.value}-${page.value}`,
    () =>
      api<unknown>(BASE, {
        query: {
          status: filter.value,
          page: page.value,
          per_page: PER_PAGE,
          ...(search.value ? { q: search.value } : {}),
        },
      }),
    { lazy: true }
  );

  const tickets = computed<HelpTicket[]>(() =>
    rawList(listRequest.data.value).items.map(ticketOf).filter((x) => x.id)
  );

  const meta = computed(() => rawObj(rawObj(listRequest.data.value)?.meta) ?? {});

  /** Tab counts over all the account's tickets (not just this page). */
  const counts = computed<TicketCounts | null>(() => {
    const c = rawObj(meta.value.counts);
    if (!c) return null;
    return Object.fromEntries(TICKET_STATUSES.map((s) => [s, rawNum(c[s]) ?? 0])) as TicketCounts;
  });

  const lastPage = computed(() => {
    const m = meta.value;
    return Math.max(1, rawNum(m.last_page, rawObj(m.pagination)?.last_page, rawObj(m.pagination)?.total_pages) ?? 1);
  });

  /* ---------------------------------------------------------- Unread */

  const { refresh: refreshUnread } = useSupportUnread();

  async function refreshAll() {
    await Promise.all([listRequest.refresh(), refreshUnread()]);
  }

  /* ---------------------------------------------- New ticket lookups */

  const categories = ref<SupportCategory[]>([]);
  const accountType = ref("");
  const categoriesPending = ref(false);
  const categoriesError = ref(false);
  let categoriesLocale = "";

  async function loadCategories(force = false) {
    if (categoriesPending.value) return;
    if (!force && categories.value.length && categoriesLocale === locale.value) return;
    categoriesPending.value = true;
    categoriesError.value = false;
    try {
      const res = await api<unknown>("tours/support/categories");
      categories.value = rawList(res)
        .items.map((c) => ({
          key: rawStr(c.key),
          label: rawLabel(c.label),
          description: rawLabel(c.description),
          requiresReference: rawStr(c.requires_reference) || null,
          issueTypes: ((Array.isArray(c.issue_types) ? c.issue_types : []) as unknown[])
            .map(rawObj)
            .filter((x): x is Raw => !!x)
            .map((x) => ({ key: rawStr(x.key), label: rawLabel(x.label) }))
            .filter((x) => x.key && x.label),
        }))
        .filter((c) => c.key && c.label);
      accountType.value = rawLabel(rawObj(rawObj(rawObj(res)?.meta)?.account_type)?.label);
      categoriesLocale = locale.value;
    } catch {
      categoriesError.value = true;
    } finally {
      categoriesPending.value = false;
    }
  }

  /** The account's items a ticket of this category links to (newest first, ≤ 20). */
  async function loadRelatedItems(category: string, q = ""): Promise<RelatedItem[]> {
    const res = await api<unknown>("tours/support/related-items", {
      query: { category, ...(q.trim() ? { q: q.trim() } : {}) },
    });
    return rawList(res).items.map(relatedOf).filter((x): x is RelatedItem => !!x);
  }

  /* ---------------------------------------------------------- Actions */

  function formBody(fields: Record<string, string | null | undefined>, files: File[]) {
    const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v != null && v !== "")) as Record<
      string,
      string
    >;
    if (!files.length) return clean;
    const fd = new FormData();
    for (const [k, v] of Object.entries(clean)) fd.append(k, v);
    files.slice(0, MAX_TICKET_FILES).forEach((f) => fd.append("attachments[]", f));
    return fd;
  }

  const sending = ref(false);

  async function openTicket(p: NewTicket): Promise<HelpTicket | null> {
    sending.value = true;
    try {
      const res = await api<unknown>(BASE, {
        method: "POST",
        body: formBody(
          {
            category: p.category,
            issue_type: p.issueType,
            subject: p.subject,
            message: p.message,
            related_type: p.relatedId ? p.relatedType : null,
            related_id: p.relatedId,
            contact_method: p.contactMethod,
          },
          p.files
        ),
      });
      // A new ticket shows under "all" on the first page.
      filter.value = "all";
      search.value = "";
      page.value = 1;
      await refreshAll();
      const d = rawData(res);
      return rawStr(d.id) ? ticketOf(d) : null;
    } finally {
      sending.value = false;
    }
  }

  const path = (id: string, action = "") => `${BASE}/${encodeURIComponent(id)}${action ? `/${action}` : ""}`;

  /**
   * Opening a ticket marks its support replies read, so the list and badges
   * refresh after. The thread reloads after every action, which also covers
   * the list (status, counts) for reply / close / reopen / rate.
   */
  async function loadTicket(id: string): Promise<TicketDetail | null> {
    const detail = detailOf(await api<unknown>(path(id)));
    if (detail) refreshAll();
    return detail;
  }

  async function replyTicket(id: string, message: string, files: File[]) {
    await api(path(id, "messages"), { method: "POST", body: formBody({ message }, files) });
  }

  async function closeTicket(id: string) {
    await api(path(id, "close"), { method: "POST" });
  }

  async function reopenTicket(id: string) {
    await api(path(id, "reopen"), { method: "POST" });
  }

  async function rateTicket(id: string, score: number, comment: string) {
    await api(path(id, "rating"), {
      method: "POST",
      body: { score, ...(comment.trim() ? { comment: comment.trim() } : {}) },
    });
  }

  return {
    // list
    tickets,
    counts,
    filter,
    search,
    page,
    lastPage,
    ticketsPending: computed(() => listRequest.status.value === "pending" || listRequest.status.value === "idle"),
    ticketsError: computed(() => !!listRequest.error.value),
    refreshTickets: listRequest.refresh,
    // new ticket
    categories,
    accountType,
    categoriesPending,
    categoriesError,
    loadCategories,
    loadRelatedItems,
    sending,
    openTicket,
    // one ticket
    loadTicket,
    replyTicket,
    closeTicket,
    reopenTicket,
    rateTicket,
  };
}

/**
 * Unread support replies (`GET tours/support/unread-count`) for nav badges.
 * Shared by every caller (one request per load, `dedupe: "defer"`), client-only
 * and silent on failure: no badge rather than an error.
 */
export function useSupportUnread() {
  const api = useApi();
  const { isAuthenticated } = useAuth();
  const request = useAsyncData(
    "support-unread-count",
    () =>
      isAuthenticated.value
        ? api<unknown>("tours/support/unread-count").catch(() => null)
        : Promise.resolve(null),
    { server: false, lazy: true, dedupe: "defer" }
  );
  const count = computed(() => Math.max(0, rawNum(rawData(request.data.value).unread) ?? 0));
  return { count, refresh: request.refresh };
}
