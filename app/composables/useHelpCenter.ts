/**
 * Help & support for the guide (`/guide/help`) and company (`/company/help`)
 * dashboards (backend reply 2026-12-09 §5.1 + §5.3).
 *
 * FAQ:  GET faqs?type=guide | type=company
 *   Content is added by the admin in groups; each group's title is the
 *   category. Groups may come as `[{ title, faqs: [...] }]` or as flat items
 *   carrying `category`; both are read. Until the content team adds any, the
 *   page shows the built-in list (`<kind>.help.faq.items`).
 *
 * Tickets: the shared support desk (`user/support/tickets`), under each
 * dashboard's own path (`tours/guide/tickets` · `company/tickets`):
 *   GET  {base}?status=          the caller's tickets
 *   POST {base}                  { support_department_id, support_issue_type_id,
 *                                  body (3–5000), attachments[] ≤ 5 } → 201
 *   GET  {base}/{id}             one ticket with its messages
 *   POST {base}/{id}/reply       { body, attachments[] }
 *   GET  user/support/departments · GET user/support/issue-types
 * A ticket belongs to the token's account only (any other id = 404).
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;
export type HelpKind = "guide" | "company";

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const str = (...values: unknown[]) => {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
};
/** `data[]`, `data.data[]`, `data.items[]` or a bare array. */
const listOf = (res: unknown): Raw[] => {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  const d = obj(data);
  const list = Array.isArray(data) ? data : ([d?.data, d?.items, d?.tickets].find(Array.isArray) ?? []);
  return (list as unknown[]).map(obj).filter((x): x is Raw => !!x);
};
const unwrap = (res: unknown): Raw | null => {
  const root = obj(res);
  return (root && "data" in root ? obj(root.data) : root) ?? null;
};

/* ------------------------------------------------------------------ FAQ */

export interface HelpFaq {
  id: string;
  question: string;
  answer: string;
  /** Category key (built-in) or group title (from the API); "" when none. */
  category: string;
}

export interface HelpCategoryCard {
  value: string;
  title: string;
  desc: string;
  count: number;
}

/** Built-in FAQ (copy in `<kind>.help.faq.items.<key>`) by category key. */
const BUILT_IN: Record<HelpKind, { categories: string[]; items: { key: string; category: string }[] }> = {
  guide: {
    categories: ["start", "assignments", "calendar", "earnings"],
    items: [
      { key: "commission", category: "earnings" },
      { key: "no_reply", category: "assignments" },
      { key: "cities", category: "calendar" },
      { key: "withdraw_assignment", category: "assignments" },
      { key: "verified_badge", category: "start" },
      { key: "payout_time", category: "earnings" },
      { key: "availability", category: "calendar" },
      { key: "public_profile", category: "start" },
    ],
  },
  company: {
    categories: ["start", "requests", "bookings", "account"],
    items: [
      { key: "payout_time", category: "bookings" },
      { key: "matching", category: "requests" },
      { key: "edit_price", category: "start" },
      { key: "cancellation", category: "bookings" },
      { key: "outside_guide", category: "requests" },
      { key: "license_update", category: "account" },
      { key: "first_tour", category: "start" },
      { key: "team", category: "account" },
    ],
  },
};

function faqOf(x: Raw, category: string): HelpFaq {
  return { id: str(x.id), question: str(x.title, x.question), answer: str(x.content, x.answer), category };
}

/** Groups `[{ title, faqs[] }]` or flat items with `category`. */
function parseFaqs(res: unknown): HelpFaq[] {
  const out: HelpFaq[] = [];
  for (const x of listOf(res)) {
    const children = [x.faqs, x.items, x.questions, x.children].find(Array.isArray) as unknown[] | undefined;
    if (children) {
      const group = str(x.title, x.name, x.category);
      for (const c of children.map(obj)) if (c) out.push(faqOf(c, group));
    } else {
      const cat = obj(x.category);
      out.push(faqOf(x, str(cat?.title, cat?.name, x.category, x.category_title)));
    }
  }
  return out.filter((f) => f.question && f.answer);
}

/* -------------------------------------------------------------- Tickets */

export type TicketStatus = "open" | "pending" | "closed";

export interface HelpTicket {
  id: string;
  subject: string;
  date: string;
  status: TicketStatus;
  statusLabel: string;
}

export interface TicketMessage {
  id: string;
  body: string;
  date: string;
  /** Written by the support team (shown on the other side). */
  staff: boolean;
  author: string;
  attachments: { name: string; url: string }[];
}

export interface TicketDetail extends HelpTicket {
  messages: TicketMessage[];
}

// A type alias (not an interface) so it fits AppSelect's `Record<string, unknown>` items.
export type SupportOption = {
  value: string;
  label: string;
  /** Issue types may belong to one department. */
  departmentId: string;
};

const CLOSED = ["closed", "resolved", "done", "solved"];
const OPEN = ["open", "new"];

export function ticketTone(status: TicketStatus): BadgeTone {
  return ({ open: "info", pending: "accent", closed: "success" } as const)[status];
}

export const MAX_TICKET_FILES = 5;

export function useHelpCenter(kind: HelpKind) {
  const api = useApi();
  const { t, locale } = useI18n();
  const base = kind === "guide" ? "tours/guide/tickets" : "company/tickets";

  /* FAQ */
  const faqRequest = useAsyncData(
    () => `${kind}-faqs-${locale.value}`,
    () => api<unknown>("faqs", { query: { type: kind } }).catch(() => null),
    { watch: [locale] }
  );

  const apiFaqs = computed(() => parseFaqs(faqRequest.data.value));

  const faqs = computed<HelpFaq[]>(() => {
    if (apiFaqs.value.length) return apiFaqs.value;
    return BUILT_IN[kind].items.map(({ key, category }) => ({
      id: key,
      question: t(`${kind}.help.faq.items.${key}.q`),
      answer: t(`${kind}.help.faq.items.${key}.a`),
      category,
    }));
  });

  /** API groups in their order, or the built-in category cards. */
  const categories = computed<HelpCategoryCard[]>(() => {
    const count = (c: string) => faqs.value.filter((f) => f.category === c).length;
    if (apiFaqs.value.length) {
      const titles = [...new Set(apiFaqs.value.map((f) => f.category).filter(Boolean))];
      return titles.map((title) => ({ value: title, title, desc: "", count: count(title) }));
    }
    return BUILT_IN[kind].categories.map((c) => ({
      value: c,
      title: t(`${kind}.help.categories.${c}.title`),
      desc: t(`${kind}.help.categories.${c}.desc`),
      count: count(c),
    }));
  });

  /* Tickets */
  const fmtDate = (value: string, withTime = false) =>
    formatDisplayDate(value, locale.value, {
      day: "numeric",
      month: "long",
      numberingSystem: "latn",
      ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    });

  function ticketOf(x: Raw): HelpTicket {
    const s = obj(x.status);
    const code = str(s?.value, x.status).toLowerCase();
    const status: TicketStatus = CLOSED.includes(code) ? "closed" : OPEN.includes(code) ? "open" : "pending";
    const at = str(x.updated_at, x.last_reply_at, x.created_at);
    // The API sends `number: "#4"` and `title: "#4 · أخرى"` (the issue type is
    // the title; there's no subject). Show the number once: "#4 · أخرى".
    const num = str(x.code, x.reference, x.number, x.id).replace(/^#+/, "");
    const rawTopic = str(
      x.subject,
      x.title,
      obj(x.issue_type)?.name,
      obj(x.issue_type)?.title,
      obj(x.department)?.name,
      x.issue_type_name,
      x.department_name
    );
    const topic = num
      ? rawTopic.replace(new RegExp(`^#*${num.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])\\s*[·:\\-–]?\\s*`), "").trim()
      : rawTopic;
    return {
      id: str(x.id),
      subject: [num && `#${num}`, topic].filter(Boolean).join(" · "),
      date: at ? fmtDate(at) : "",
      status,
      statusLabel: rawLabel(s?.label, x.status_label) || t(`guide.help.tickets.status.${status}`),
    };
  }

  const ticketRequest = useAsyncData(
    () => `${kind}-tickets-${locale.value}`,
    () => api<unknown>(base),
    { watch: [locale] }
  );

  const tickets = computed<HelpTicket[]>(() => listOf(ticketRequest.data.value).map(ticketOf).filter((x) => x.id));

  // Department / issue-type lookups: loaded when the ticket form opens.
  const lookups = useAsyncData(
    () => `support-lookups-${locale.value}`,
    async () => {
      const [deps, types] = await Promise.all([
        api<unknown>("user/support/departments").catch(() => null),
        api<unknown>("user/support/issue-types").catch(() => null),
      ]);
      const opt = (x: Raw): SupportOption => ({
        value: str(x.id),
        label: str(x.name, x.title, x.label),
        departmentId: str(x.support_department_id, x.department_id, obj(x.department)?.id),
      });
      return {
        departments: listOf(deps).map(opt).filter((o) => o.value && o.label),
        issueTypes: listOf(types).map(opt).filter((o) => o.value && o.label),
      };
    },
    { immediate: false, watch: [locale], default: () => ({ departments: [], issueTypes: [] }) }
  );

  function loadLookups() {
    if (!lookups.data.value.departments.length && lookups.status.value !== "pending") return lookups.refresh();
  }

  function formBody(fields: Record<string, string>, files: File[]) {
    if (!files.length) return fields;
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.append(k, v);
    files.slice(0, MAX_TICKET_FILES).forEach((f) => fd.append("attachments[]", f));
    return fd;
  }

  const sending = ref(false);

  async function openTicket(p: { departmentId: string; issueTypeId: string; body: string; files: File[] }) {
    sending.value = true;
    try {
      await api(base, {
        method: "POST",
        body: formBody(
          { support_department_id: p.departmentId, support_issue_type_id: p.issueTypeId, body: p.body },
          p.files
        ),
      });
      await ticketRequest.refresh();
    } finally {
      sending.value = false;
    }
  }

  /* One ticket's thread */
  function messageOf(m: Raw, i: number): TicketMessage {
    const sender = obj(m.sender) ?? obj(m.user) ?? obj(m.author) ?? {};
    const role = str(sender.type, m.sender_type, m.author_type).toLowerCase();
    const at = str(m.created_at, m.date);
    const files = (Array.isArray(m.attachments) ? m.attachments : []) as unknown[];
    return {
      id: str(m.id) || String(i),
      body: str(m.body, m.message, m.content),
      date: at ? fmtDate(at, true) : "",
      staff:
        m.is_staff === true || m.is_admin === true || m.from_support === true ||
        ["admin", "staff", "support", "agent", "employee"].includes(role),
      author: str(sender.name, m.sender_name, m.author_name),
      attachments: files
        .map((f) => {
          const o = obj(f);
          const url = str(o?.url, o?.file_url, o?.path, f);
          return { url, name: str(o?.name, o?.original_name, o?.file_name) || url.split("/").pop() || url };
        })
        .filter((f) => f.url),
    };
  }

  async function loadTicket(id: string): Promise<TicketDetail | null> {
    const d = unwrap(await api<unknown>(`${base}/${encodeURIComponent(id)}`));
    if (!d) return null;
    const ticket = obj(d.ticket) ?? d;
    const messages = ([d.messages, ticket.messages, d.replies, ticket.replies].find(Array.isArray) ?? []) as unknown[];
    return {
      ...ticketOf(ticket),
      messages: messages.map(obj).filter((m): m is Raw => !!m).map(messageOf).filter((m) => m.body || m.attachments.length),
    };
  }

  async function replyTicket(id: string, body: string, files: File[]) {
    await api(`${base}/${encodeURIComponent(id)}/reply`, { method: "POST", body: formBody({ body }, files) });
    await ticketRequest.refresh();
  }

  return {
    faqs,
    categories,
    faqPending: faqRequest.pending,
    tickets,
    ticketsPending: ticketRequest.pending,
    ticketsError: computed(() => !!ticketRequest.error.value && !ticketRequest.data.value),
    refreshTickets: ticketRequest.refresh,
    departments: computed(() => lookups.data.value.departments),
    issueTypes: computed(() => lookups.data.value.issueTypes),
    lookupsPending: computed(() => lookups.status.value === "pending"),
    loadLookups,
    sending,
    openTicket,
    loadTicket,
    replyTicket,
  };
}
