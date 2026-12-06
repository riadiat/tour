import type { CompanyStat, CustomerRequest, RequestStatus } from "~/types/company";

/** Filter tabs: every request status plus `all`. */
export type RequestFilter = RequestStatus | "all";

/**
 * Customer requests matched to the company (`/company/requests`).
 * Owns the demo list plus its filtering/search, so the page only binds UI.
 * No endpoint yet — swap `requests` for a `useAsyncData` call when it lands.
 */
export function useCompanyRequests() {
  const { t } = useI18n();
  const lt = useLocaleText();

  const filter = ref<RequestFilter>("new");
  const search = ref("");

  const requests = computed<CustomerRequest[]>(() => [
    {
      id: "418",
      ref: "RQ-0418",
      status: "new",
      title: lt("العلا · مجموعة · 8 أشخاص", "AlUla · Group · 8 people"),
      dates: lt("12–14 فبراير 2027", "12–14 Feb 2027"),
      budget: lt("2,000–3,500 ر.س للشخص", "SAR 2,000–3,500 per person"),
      services: lt("إقامة · مواصلات · مرشد · تجارب", "Stay · Transport · Guide · Experiences"),
      hoursLeft: 31,
      match: 95,
    },
    {
      id: "421",
      ref: "RQ-0421",
      status: "new",
      title: lt("الرياض والدرعية · شركة · وفد 20 شخص", "Riyadh & Diriyah · Company · 20 delegates"),
      dates: lt("3–5 مارس 2027", "3–5 Mar 2027"),
      budget: lt("3,000–5,000 ر.س للشخص", "SAR 3,000–5,000 per person"),
      services: lt("إقامة · مواصلات · قاعة اجتماعات", "Stay · Transport · Meeting room"),
      hoursLeft: 40,
      match: 88,
    },
    {
      id: "425",
      ref: "RQ-0425",
      status: "new",
      title: lt("أبها · عائلة · 5 أشخاص", "Abha · Family · 5 people"),
      dates: lt("عيد الفطر 2027 (مرن)", "Eid al-Fitr 2027 (flexible)"),
      budget: lt("1,500–2,500 ر.س للشخص", "SAR 1,500–2,500 per person"),
      services: lt("إقامة · مرشد · تجارب", "Stay · Guide · Experiences"),
      hoursLeft: 46,
      match: 82,
    },
    {
      id: "409",
      ref: "RQ-0409",
      status: "new",
      title: lt("جدة · معرض · 12 عارضة", "Jeddah · Exhibition · 12 exhibitors"),
      dates: lt("20–23 يناير 2027", "20–23 Jan 2027"),
      budget: lt("حسب الطلب للشخص", "On request per person"),
      services: lt("مواصلات · إقامة · تنسيق جناح", "Transport · Stay · Booth setup"),
      hoursLeft: 9,
      match: 76,
    },
    {
      id: "398",
      ref: "RQ-0398",
      status: "new",
      title: lt("مكة والمدينة · مجموعة 10 أشخاص", "Makkah & Madinah · Group of 10"),
      dates: lt("فبراير 2027", "Feb 2027"),
      budget: lt("2,500–4,000 ر.س للشخص", "SAR 2,500–4,000 per person"),
      services: lt("إقامة · مواصلات · مرشد ديني", "Stay · Transport · Religious guide"),
      hoursLeft: 20,
      match: 71,
    },
    {
      id: "377",
      ref: "RQ-0377",
      status: "offered",
      title: lt("جدة التاريخية · زوجين", "Historic Jeddah · Couple"),
      dates: lt("8–9 ديسمبر 2026", "8–9 Dec 2026"),
      budget: lt("1,200–2,000 ر.س للشخص", "SAR 1,200–2,000 per person"),
      services: lt("إقامة · مرشد", "Stay · Guide"),
      hoursLeft: 0,
      match: 84,
    },
    {
      id: "361",
      ref: "RQ-0361",
      status: "accepted",
      title: lt("الدرعية · مجموعة نور · 6 أشخاص", "Diriyah · Noor group · 6 people"),
      dates: lt("10 نوفمبر 2026", "10 Nov 2026"),
      budget: lt("1,500 ر.س للشخص", "SAR 1,500 per person"),
      services: lt("مرشد · تجارب", "Guide · Experiences"),
      hoursLeft: 0,
      match: 90,
    },
    {
      id: "340",
      ref: "RQ-0340",
      status: "closed",
      title: lt("أبها · فرد", "Abha · Solo"),
      dates: lt("2 نوفمبر 2026", "2 Nov 2026"),
      budget: lt("1,200 ر.س للشخص", "SAR 1,200 per person"),
      services: lt("مرشد", "Guide"),
      hoursLeft: 0,
      match: 64,
    },
  ]);

  const countOf = (status: RequestStatus) =>
    requests.value.filter((r) => r.status === status).length;

  const visible = computed(() => {
    const q = search.value.trim().toLowerCase();
    return requests.value.filter(
      (r) =>
        (filter.value === "all" || r.status === filter.value) &&
        (!q || r.ref.toLowerCase().includes(q) || r.title.toLowerCase().includes(q))
    );
  });

  const stats = computed<CompanyStat[]>(() => [
    { key: "new", value: String(countOf("new")), caption: t("company.requests.stats.new"), tone: "accent" },
    { key: "offered", value: "12", caption: t("company.requests.stats.offered"), tone: "info" },
    { key: "accepted", value: "4", caption: t("company.requests.stats.accepted"), tone: "success" },
    { key: "rate", value: "33%", caption: t("company.requests.stats.rate"), tone: "purple" },
  ]);

  return { requests, visible, stats, filter, search, countOf };
}
