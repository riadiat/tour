/**
 * Help & support for the signed-in company (`/company/help`).
 *
 *   GET  faqs?type=company      live FAQ list; until the admin adds company
 *                               FAQs the page shows the built-in list in
 *                               `company.help.faq.items`
 *   GET  company/tickets 🔒     requested in BACKEND_REQUESTS.md #24 (404 today)
 *   POST company/tickets 🔒     same; until it ships a ticket goes through the
 *                               live contact form (`POST contact`)
 *
 * Shapes match the guide's help page, whose cards this page reuses.
 */
import type { HelpFaq, HelpTicket, TicketStatus } from "~/composables/useGuideHelp";

export const COMPANY_HELP_CATEGORIES = ["start", "requests", "bookings", "account"] as const;
export type CompanyHelpCategory = (typeof COMPANY_HELP_CATEGORIES)[number];

export type CompanyHelpFaq = Omit<HelpFaq, "category"> & { category: CompanyHelpCategory | "" };

const BUILT_IN: { key: string; category: CompanyHelpCategory }[] = [
  { key: "payout_time", category: "bookings" },
  { key: "matching", category: "requests" },
  { key: "edit_price", category: "start" },
  { key: "cancellation", category: "bookings" },
  { key: "outside_guide", category: "requests" },
  { key: "license_update", category: "account" },
  { key: "first_tour", category: "start" },
  { key: "team", category: "account" },
];

const CLOSED = ["closed", "resolved", "done", "solved"];
const OPEN = ["open", "new"];

export function useCompanyHelp() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { user } = useAuth();

  const faqRequest = useAsyncData(
    () => `company-faqs-${locale.value}`,
    () => api<unknown>("faqs", { query: { type: "company" } }).catch(() => null),
    { watch: [locale] }
  );

  const faqs = computed<CompanyHelpFaq[]>(() => {
    const fromApi = rawList(faqRequest.data.value)
      .items.map((x) => {
        const cat = rawCode(x.category)[0] as CompanyHelpCategory;
        return {
          id: rawStr(x.id),
          question: rawStr(x.title, x.question),
          answer: rawStr(x.content, x.answer),
          category: COMPANY_HELP_CATEGORIES.includes(cat) ? cat : ("" as const),
        };
      })
      .filter((f) => f.question && f.answer);
    if (fromApi.length) return fromApi;
    return BUILT_IN.map(({ key, category }) => ({
      id: key,
      question: t(`company.help.faq.items.${key}.q`),
      answer: t(`company.help.faq.items.${key}.a`),
      category,
    }));
  });

  const ticketRequest = useAsyncData(
    () => `company-tickets-${locale.value}`,
    () => api<unknown>("company/tickets"),
    { watch: [locale] }
  );

  const tickets = computed<HelpTicket[]>(() =>
    rawList(ticketRequest.data.value, "tickets")
      .items.map((x) => {
        const [code, label] = rawCode(x.status);
        const status: TicketStatus = CLOSED.includes(code) ? "closed" : OPEN.includes(code) ? "open" : "pending";
        const at = rawStr(x.updated_at, x.created_at, x.date);
        const ref = rawStr(x.code, x.reference);
        return {
          id: rawStr(x.id),
          subject: [ref && `#${ref}`, rawStr(x.subject, x.title)].filter(Boolean).join(" · "),
          date: at ? formatDisplayDate(at, locale.value, { day: "numeric", month: "long", numberingSystem: "latn" }) : "",
          status,
          statusLabel: label || t(`guide.help.tickets.status.${status}`),
        };
      })
      .filter((x) => x.subject)
  );

  const ticketsCode = computed(() => rawStatus(ticketRequest.error.value));
  const ticketsUnavailable = computed(() => ticketsCode.value === 404 || ticketsCode.value === 405);

  const sending = ref(false);
  async function openTicket(subject: string, message: string) {
    sending.value = true;
    try {
      if (!ticketsUnavailable.value) {
        await api("company/tickets", { method: "POST", body: { subject, message } });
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
          message: `[${t("company.help.ticket_prefix")}] ${subject} — ${message}`.slice(0, 255),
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
    ticketsUnavailable,
    sending,
    openTicket,
  };
}
