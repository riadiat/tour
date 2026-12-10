import type { CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Reviews of the company's tours (`/company/reviews`).
 *
 *   GET  company/reviews 🔒 (backend reply §7). Item fields aren't
 *        documented, so they're read defensively (BACKEND_REQUESTS.md #24).
 *   POST company/reviews/{id}/reply { text } 🔒 (2–1000 characters; backend
 *        reply 2026-12-09 §5.1). One reply per review: sending again REPLACES
 *        it. It comes back on the list as `reply { text, replied_at }` (and
 *        publicly on the tour as `company_reply`). A review that isn't on one
 *        of the company's tours = 404.
 */
export type ReviewFilter = "awaiting" | "all" | "five" | "four_less";

export interface CompanyReview {
  id: string;
  name: string;
  avatar: string;
  meta: string;
  rating: number;
  text: string;
  reply: string;
}

export interface RatingBucket {
  stars: number;
  share: number;
}

export function useCompanyReviews() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { number } = useMoney();
  const list = useCompanyList("reviews", "company/reviews", ["reviews"]);

  const fmt = (v: string) =>
    formatDisplayDate(v, locale.value, { day: "numeric", month: "long", numberingSystem: "latn" });

  /** Replies sent from this page, shown before the list refreshes. */
  const sent = ref<Record<string, string>>({});

  function toReview(r: RawRecord): CompanyReview {
    const user = rawObj(r.user) ?? rawObj(r.customer) ?? {};
    const tour = rawObj(r.tour) ?? {};
    const reply = rawObj(r.reply) ?? rawObj(r.company_reply);
    const at = rawStr(r.created_at, r.date);
    const id = rawStr(r.id);
    return {
      id,
      name: rawStr(user.name, r.customer_name, r.user_name, r.name),
      avatar: rawStr(user.image, r.avatar),
      meta: [rawText(tour.title ?? r.tour_title, locale.value), at ? fmt(at) : ""].filter(Boolean).join(" · "),
      rating: rawNum(r.rating, r.stars, r.rate) ?? 0,
      text: rawStr(r.comment, r.review, r.content, r.body, r.text),
      reply: sent.value[id] ?? rawStr(reply?.text, reply?.body, typeof r.reply === "string" ? r.reply : "", r.company_reply, r.reply_text),
    };
  }

  const reviews = computed(() => list.items.value.map(toReview).filter((r) => r.id && (r.rating || r.text)));
  const awaiting = computed(() => reviews.value.filter((r) => !r.reply).length);

  const filter = ref<ReviewFilter>("awaiting");
  // Nothing waits for a reply: open on every review instead of an empty tab.
  watch(
    () => list.pending.value,
    (p) => {
      if (!p && filter.value === "awaiting" && !awaiting.value) filter.value = "all";
    },
    { immediate: true }
  );

  const filtered = computed(() =>
    reviews.value.filter((r) =>
      filter.value === "awaiting" ? !r.reply : filter.value === "five" ? r.rating >= 5 : filter.value === "four_less" ? r.rating <= 4 : true
    )
  );

  const { visible, pager } = useCompanyPager(filtered, list, 10);

  const average = computed(() => {
    const s = list.stats.value ?? {};
    const fromApi = rawNum(s.average, s.avg_rating, s.rating);
    if (fromApi != null) return fromApi;
    const rated = reviews.value.filter((r) => r.rating);
    return rated.length ? rated.reduce((a, r) => a + r.rating, 0) / rated.length : null;
  });

  const stats = computed<CompanyStat[]>(() => {
    const s = list.stats.value ?? {};
    const count = rawNum(s.count, s.total) ?? (list.meta.value?.total || reviews.value.length);
    const replied = reviews.value.length ? ((reviews.value.length - awaiting.value) / reviews.value.length) * 100 : null;
    const rate = rawNum(s.reply_rate) ?? replied;
    return [
      { key: "avg", value: average.value == null ? "—" : `★ ${average.value.toFixed(1)}`, caption: t("company.reviews.stats.avg"), tone: "accent" },
      { key: "count", value: number(count), caption: t("company.reviews.stats.count"), tone: "info" },
      { key: "rate", value: rate == null ? "—" : `${Math.round(rate)}%`, caption: t("company.reviews.stats.reply_rate"), tone: "success" },
      { key: "awaiting", value: number(rawNum(s.awaiting_reply, s.pending_reply) ?? awaiting.value), caption: t("company.reviews.stats.awaiting"), tone: "accent" },
    ];
  });

  /** Share of each star value, 5 → 1 (the API may send counts or percentages). */
  const distribution = computed<RatingBucket[]>(() => {
    const dist = rawObj(list.stats.value?.distribution) ?? rawObj(list.stats.value?.breakdown);
    const STARS = [5, 4, 3, 2, 1];
    const fromApi = STARS.map((n) => rawNum(dist?.[n]));
    const counts = fromApi.some((n) => n != null)
      ? fromApi.map((n) => n ?? 0)
      : STARS.map((n) => reviews.value.filter((r) => Math.round(r.rating) === n).length);
    const sum = counts.reduce((a, b) => a + b, 0);
    return STARS.map((stars, i) => ({ stars, share: sum ? Math.round((counts[i]! / sum) * 100) : 0 }));
  });

  /** Tags customers praise / criticize, when the API provides them. */
  const tagsOf = (v: unknown) =>
    (Array.isArray(v) ? v : []).map((x) => rawStr(rawObj(x)?.label, rawObj(x)?.name, x)).filter(Boolean);
  const praised = computed(() => tagsOf(list.stats.value?.praised ?? list.stats.value?.top_praised));
  const criticized = computed(() => tagsOf(list.stats.value?.criticized ?? list.stats.value?.top_criticized));

  const replying = ref<string | null>(null);
  /** Sends (or replaces) the reply. Resolves with `null` or the error to show. */
  async function reply(id: string, text: string): Promise<string | null> {
    replying.value = id;
    try {
      await api(`company/reviews/${encodeURIComponent(id)}/reply`, { method: "POST", body: { text } });
      sent.value = { ...sent.value, [id]: text };
      return null;
    } catch (e) {
      const { status, message, fields } = parseAuthError(e);
      if (status === 404) return t("company.reviews.reply_not_found");
      return fields.text || message || t("company.reviews.reply_error");
    } finally {
      replying.value = null;
    }
  }

  return { ...list, reviews, visible, pager, stats, filter, awaiting, distribution, praised, criticized, reply, replying };
}
