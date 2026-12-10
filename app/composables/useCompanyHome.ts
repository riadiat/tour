import type { BadgeTone, CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Dashboard home (`/company`).
 *
 *   GET company/dashboard  → stats { month_revenue, currency, month_bookings,
 *                            upcoming_tours, open_requests }, upcoming[],
 *                            latest_bookings[], nav_badges (documented in
 *                            FRONT_API_CHANGES_CONSULTATIONS_AND_QA.md §6)
 *   GET company/reports    → by_month[] for the 6-month revenue bars
 *   GET company/reviews    → the latest reviews and the average rating
 *
 * Item fields inside upcoming[] / latest_bookings[] / by_month[] aren't
 * documented, so they're read defensively (BACKEND_REQUESTS.md #24).
 */

/** Shared with the layout, which shows `nav_badges.requests` in the sidebar. */
export function useCompanySummary() {
  const api = useApi();
  const { locale } = useI18n();
  return useAsyncData(
    () => `company-dashboard-${locale.value}`,
    () => api<unknown>("company/dashboard"),
    { watch: [locale] }
  );
}

export interface HomeUpcoming {
  id: string;
  title: string;
  meta: string;
  date: string;
}

export type ActionKind = "travelers" | "payment" | "guide" | "other";

export interface HomeAction {
  code: string;
  title: string;
  note: string;
  status: { label: string; tone: BadgeTone };
  kind: ActionKind;
}

export interface HomeBar {
  key: string;
  label: string;
  value: number;
  short: string;
}

export interface HomeReview {
  id: string;
  name: string;
  rating: number;
  text: string;
}

const PENDING_PAYMENT = ["pending_payment", "awaiting_payment", "unpaid", "partially_paid", "deposit_paid", "pending"];

export function useCompanyHome() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { sar, number } = useMoney();
  const localePath = useLocalePath();

  const summary = useCompanySummary();
  const reviewsReq = useAsyncData(
    () => `company-home-reviews-${locale.value}`,
    () => api<unknown>("company/reviews").catch(() => null),
    { watch: [locale] }
  );
  const reportsReq = useAsyncData(
    () => `company-home-reports-${locale.value}`,
    () => api<unknown>("company/reports").catch(() => null),
    { watch: [locale] }
  );

  const data = computed(() => rawData(summary.data.value));
  const s = computed(() => rawObj(data.value.stats) ?? {});

  const fmtDay = (v: string) =>
    formatDisplayDate(v, locale.value, { day: "numeric", month: "long", timeZone: EVENT_TIME_ZONE, numberingSystem: "latn" });

  const reviews = computed<HomeReview[]>(() =>
    rawList(reviewsReq.data.value, "reviews")
      .items.map((r) => {
        const user = rawObj(r.user) ?? rawObj(r.customer) ?? {};
        return {
          id: rawStr(r.id),
          name: rawStr(user.name, r.customer_name, r.user_name, r.name),
          rating: rawNum(r.rating, r.stars, r.rate) ?? 0,
          text: rawStr(r.comment, r.review, r.content, r.body, r.text),
        };
      })
      .filter((r) => r.text || r.rating)
      .slice(0, 2)
  );

  const avgRating = computed(() => {
    const st = rawList(reviewsReq.data.value).stats;
    const fromApi = rawNum(s.value.rating, s.value.avg_rating, st?.average, st?.avg_rating, st?.rating);
    if (fromApi != null) return fromApi;
    const all = rawList(reviewsReq.data.value, "reviews").items.map((r) => rawNum(r.rating, r.stars)).filter((n): n is number => n != null);
    return all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
  });

  const company = computed(() => {
    const c = rawObj(data.value.company) ?? {};
    return {
      name: rawText(c.name ?? c.trade_name ?? data.value.company_name, locale.value),
      licenseUntil: rawStr(c.license_expires_at, data.value.license_expires_at),
    };
  });

  const stats = computed<CompanyStat[]>(() => {
    const v = s.value;
    const bookings = rawNum(v.month_bookings);
    const revenue = rawNum(v.month_revenue);
    const requests = rawNum(v.open_requests, v.new_requests);
    const rating = avgRating.value;
    return [
      { key: "bookings", value: bookings == null ? "—" : number(bookings), caption: t("company.home.stats.month_bookings"), tone: "info" },
      { key: "revenue", value: revenue == null ? "—" : sar(revenue), caption: t("company.home.stats.month_revenue"), tone: "success" },
      { key: "requests", value: requests == null ? "—" : number(requests), caption: t("company.home.stats.new_requests"), tone: "accent", to: localePath("/company/requests") },
      { key: "rating", value: rating == null ? "—" : `★ ${rating.toFixed(1)}`, caption: t("company.home.stats.rating"), tone: "purple" },
    ];
  });

  const upcoming = computed<HomeUpcoming[]>(() =>
    (Array.isArray(data.value.upcoming) ? data.value.upcoming : [])
      .map((x) => rawObj(x))
      .filter((x): x is RawRecord => !!x)
      .slice(0, 3)
      .map((u) => {
        const tour = rawObj(u.tour) ?? {};
        const guide = rawObj(u.guide) ?? {};
        const people = rawNum(u.travelers_count, u.people, u.seats_booked, u.bookings_count);
        const guideName = rawStr(guide.name, u.guide_name);
        return {
          id: rawStr(u.id, u.code),
          title: rawStr(u.title, tour.title, u.name),
          meta: [guideName && t("company.home.guide", { name: guideName }), people != null && t("company.home.people", { n: people })]
            .filter(Boolean)
            .join(" · "),
          date: fmtDay(rawStr(u.date_from, u.date, u.start_date, u.starts_at)),
        };
      })
      .filter((u) => u.title)
  );

  const actions = computed<HomeAction[]>(() =>
    (Array.isArray(data.value.latest_bookings) ? data.value.latest_bookings : [])
      .map((x) => rawObj(x))
      .filter((x): x is RawRecord => !!x)
      .map((b): HomeAction | null => {
        const tour = rawObj(b.tour) ?? {};
        const customer = rawObj(b.customer) ?? rawObj(b.user) ?? {};
        const city = rawStr(rawObj(tour.city)?.name, rawObj(b.city)?.name, b.city_name);
        const [code] = rawCode(b.status);
        const total = rawNum(b.travelers_count, b.people);
        const filled = rawNum(b.travelers_filled, b.travelers_completed);
        const noGuide = b.has_guide === false || b.guide_assigned === false;

        let kind: ActionKind | null = null;
        let note = "";
        if (total != null && filled != null && filled < total) {
          kind = "travelers";
          note = t("company.home.actions.travelers_note", { filled, total });
        } else if (PENDING_PAYMENT.includes(code)) {
          kind = "payment";
          note = t("company.home.actions.payment_note");
        } else if (noGuide) {
          kind = "guide";
          note = t("company.home.actions.guide_note");
        }
        if (!kind) return null;

        const tone: BadgeTone = kind === "payment" ? "accent" : kind === "guide" ? "danger" : "info";
        return {
          code: rawStr(b.code, b.booking_code, b.id),
          title: [rawStr(b.code, b.booking_code), city || rawStr(tour.title), rawStr(customer.name, b.customer_name)]
            .filter(Boolean)
            .join(" · "),
          note,
          // The badge names what's missing, not the booking's own status.
          status: { label: t(`company.home.actions.status.${kind}`), tone },
          kind,
        };
      })
      .filter((a): a is HomeAction => !!a)
      .slice(0, 3)
  );

  const bars = computed<HomeBar[]>(() => {
    const report = rawData(reportsReq.data.value);
    const rows = (Array.isArray(report.by_month) ? report.by_month : [])
      .map((x) => rawObj(x))
      .filter((x): x is RawRecord => !!x)
      .map((m) => {
        const month = rawStr(m.month, m.period, m.label);
        const value = rawNum(m.revenue, m.total, m.amount) ?? 0;
        // "2026-12" → "ديسمبر"; anything else is shown as sent.
        const label = /^\d{4}-\d{2}/.test(month)
          ? formatDisplayDate(`${month.slice(0, 7)}-01T12:00:00`, locale.value, { month: "long" })
          : month;
        return { key: month, label, value, short: value >= 1000 ? `${Math.round(value / 1000)}k` : number(value) };
      });
    return rows.slice(-6);
  });

  return {
    company,
    stats,
    upcoming,
    actions,
    bars,
    reviews,
    pending: summary.pending,
    error: summary.error,
    reviewsPending: reviewsReq.pending,
    reportsPending: reportsReq.pending,
    refresh: summary.refresh,
  };
}
