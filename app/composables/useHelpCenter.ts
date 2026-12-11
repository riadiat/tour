/**
 * FAQ for the guide (`/guide/help`) and company (`/company/help`) help pages
 * (backend reply 2026-12-09 §5.1). Support tickets live in `useSupport`.
 *
 * FAQ:  GET faqs?type=guide | type=company
 *   Content is added by the admin in groups; each group's title is the
 *   category. Groups may come as `[{ title, faqs: [...] }]` or as flat items
 *   carrying `category`; both are read. Until the content team adds any, the
 *   page shows the built-in list (`<kind>.help.faq.items`).
 */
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

export function useHelpCenter(kind: HelpKind) {
  const api = useApi();
  const { t, locale } = useI18n();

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

  return {
    faqs,
    categories,
    faqPending: faqRequest.pending,
  };
}
