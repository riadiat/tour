/**
 * Help & support for the signed-in guide (`/guide/help`).
 *
 *   GET  faqs?type=guide          live; returns `[]` until the admin adds guide
 *                                 FAQs, so the page falls back to the built-in
 *                                 list in `guide.help.faq.items`
 *   GET  tours/guide/tickets      🔒 requested in BACKEND_REQUESTS.md #19 (404 today)
 *   POST tours/guide/tickets      🔒 same; until it ships a new ticket is sent
 *                                 through the live contact form (`POST contact`)
 */
import type { BadgeTone } from "~/types/company";

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const str = (...values: unknown[]) => {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
};
const listOf = (res: unknown): unknown[] => {
  if (Array.isArray(res)) return res;
  const root = obj(res);
  if (Array.isArray(root?.data)) return root.data;
  return Array.isArray(obj(root?.data)?.data) ? (obj(root?.data)!.data as unknown[]) : [];
};

export const HELP_CATEGORIES = ["start", "assignments", "calendar", "earnings"] as const;
export type HelpCategory = (typeof HELP_CATEGORIES)[number];

/** Built-in guide FAQ (copy in `guide.help.faq.items.<key>`), grouped by category. */
const BUILT_IN: { key: string; category: HelpCategory }[] = [
  { key: "commission", category: "earnings" },
  { key: "no_reply", category: "assignments" },
  { key: "cities", category: "calendar" },
  { key: "withdraw_assignment", category: "assignments" },
  { key: "verified_badge", category: "start" },
  { key: "payout_time", category: "earnings" },
  { key: "availability", category: "calendar" },
  { key: "public_profile", category: "start" },
];

export interface HelpFaq {
  id: string;
  question: string;
  answer: string;
  /** Empty when the API doesn't say. */
  category: HelpCategory | "";
}

export type TicketStatus = "open" | "pending" | "closed";

export interface HelpTicket {
  id: string;
  subject: string;
  date: string;
  status: TicketStatus;
  statusLabel: string;
}

const CLOSED = ["closed", "resolved", "done", "solved"];
const OPEN = ["open", "new"];

export function ticketTone(status: TicketStatus): BadgeTone {
  return ({ open: "info", pending: "accent", closed: "success" } as const)[status];
}

export function useGuideHelp() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { user } = useAuth();

  const faqRequest = useAsyncData(
    () => `guide-faqs-${locale.value}`,
    () => api<unknown>("faqs", { query: { type: "guide" } }).catch(() => null),
    { watch: [locale] }
  );

  const faqs = computed<HelpFaq[]>(() => {
    const fromApi = listOf(faqRequest.data.value)
      .map((x) => obj(x))
      .filter((x): x is Raw => !!x)
      .map((x) => {
        const cat = str(x.category, obj(x.category)?.value) as HelpCategory;
        return {
          id: str(x.id),
          question: str(x.title, x.question),
          answer: str(x.content, x.answer),
          category: HELP_CATEGORIES.includes(cat) ? cat : ("" as const),
        };
      })
      .filter((f) => f.question && f.answer);
    if (fromApi.length) return fromApi;
    return BUILT_IN.map(({ key, category }) => ({
      id: key,
      question: t(`guide.help.faq.items.${key}.q`),
      answer: t(`guide.help.faq.items.${key}.a`),
      category,
    }));
  });

  const ticketRequest = useAsyncData(
    () => `guide-tickets-${locale.value}`,
    () => api<unknown>("tours/guide/tickets"),
    { watch: [locale] }
  );

  const fmtDate = (value: string) =>
    formatDisplayDate(value, locale.value, { day: "numeric", month: "long", numberingSystem: "latn" });

  const tickets = computed<HelpTicket[]>(() =>
    listOf(ticketRequest.data.value)
      .map((x) => obj(x))
      .filter((x): x is Raw => !!x)
      .map((x) => {
        const s = obj(x.status);
        const code = str(s?.value, x.status).toLowerCase();
        const status: TicketStatus = CLOSED.includes(code) ? "closed" : OPEN.includes(code) ? "open" : "pending";
        const at = str(x.updated_at, x.created_at, x.date);
        return {
          id: str(x.id),
          subject: str(x.subject, x.title),
          date: at ? fmtDate(at) : "",
          status,
          statusLabel: str(s?.label) || t(`guide.help.tickets.status.${status}`),
        };
      })
      .filter((x) => x.subject)
  );

  const ticketsCode = computed(() => (ticketRequest.error.value as { statusCode?: number } | null)?.statusCode);

  const sending = ref(false);
  /**
   * Opens a ticket. Until `POST tours/guide/tickets` exists the message goes
   * through the contact form (255 characters max) with the guide's account.
   */
  async function openTicket(subject: string, message: string) {
    sending.value = true;
    try {
      if (ticketsCode.value !== 404 && ticketsCode.value !== 405) {
        await api("tours/guide/tickets", { method: "POST", body: { subject, message } });
        await ticketRequest.refresh();
        return;
      }
      const u = user.value;
      await api("contact", {
        method: "POST",
        body: {
          name: u?.name ?? "",
          email: u?.email ?? "",
          ...(u?.phone ? { phone: `${u.phone_code ?? ""}${u.phone}` } : {}),
          message: `[${t("guide.help.ticket.prefix")}] ${subject} — ${message}`.slice(0, 255),
        },
      });
    } finally {
      sending.value = false;
    }
  }

  return {
    faqs,
    faqPending: faqRequest.pending,
    tickets,
    ticketsPending: ticketRequest.pending,
    /** No tickets endpoint yet: the card says so instead of listing. */
    ticketsUnavailable: computed(() => ticketsCode.value === 404 || ticketsCode.value === 405),
    /** The account has no email, which the contact-form fallback requires. */
    needsEmail: computed(() => (ticketsCode.value === 404 || ticketsCode.value === 405) && !user.value?.email),
    sending,
    openTicket,
  };
}
