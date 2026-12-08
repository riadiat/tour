/**
 * State + sample content for the "Request your trip" page (`/request`).
 *
 * Follows the project convention (composables + `useState`, no Pinia): every
 * selection lives in one SSR-safe `useState` bag so each `Request*` component
 * can read/write the same form without prop-drilling, while the option lists
 * and the derived summary are localized `computed`s co-located here (same shape
 * as `usePlanner`). Reusable chrome labels stay in i18n (`request.*`); only
 * content — option labels, the summary values — lives here.
 *
 * This is a structured request flow (tell us what you want → licensed companies
 * and guides send offers within 48h), distinct from the AI planner in
 * `usePlanner`. The shape is API-ready: the submit handler is the single seam
 * to wire to the backend later.
 */
import {
  mdiAccountGroupOutline,
  mdiAccountMultipleOutline,
  mdiDomain,
  mdiStorefrontOutline,
} from "@mdi/js";

export interface RequestOption {
  value: string | number;
  label: string;
  /** Short form used in the compact summary (falls back to label). */
  short?: string;
}

export interface RequestType {
  value: string;
  icon: string;
  title: string;
  desc: string;
}

export interface SummaryRow {
  key: string;
  label: string;
  value: string;
}

interface TripRequestForm {
  requestType: string;
  destination: string;
  date: string;
  dateMode: string;
  adults: number;
  children: number;
  duration: string;
  budgetFrom: number;
  budgetTo: number;
  interests: string[];
  services: string[];
  notes: string;
  name: string;
  phone: string;
  contact: string[];
}

/** How many months ahead the "when" picker offers (current month included). */
const MONTH_OPTIONS = 12;

/** "2026-12" — stable option value for a calendar month. */
function monthValue(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function useTripRequest() {
  const { t, locale } = useI18n();
  const ar = computed(() => locale.value === "ar");
  const fmt = (n: number) => n.toLocaleString("en-US");

  // Shared, SSR-safe selection state. Defaults mirror the Figma mock.
  const form = useState<TripRequestForm>("trip-request", () => ({
    requestType: "group",
    destination: "alula",
    date: monthValue(new Date()),
    dateMode: "flexible",
    adults: 6,
    children: 2,
    duration: "d3",
    budgetFrom: 2000,
    budgetTo: 3500,
    interests: ["heritage", "nature", "food"],
    services: ["stay", "transport", "guide", "experiences"],
    notes: "",
    name: "",
    phone: "",
    contact: ["platform", "whatsapp"],
  }));

  // ---- Section 1: request types ----------------------------------------
  const requestTypes = computed<RequestType[]>(() =>
    ar.value
      ? [
          { value: "individual", icon: mdiAccountMultipleOutline, title: "فرد أو عائلة", desc: "رحلة خاصة لك ولأهلك" },
          { value: "group", icon: mdiAccountGroupOutline, title: "مجموعة", desc: "أصدقاء أو مجموعة من 6 أشخاص وأكثر" },
          { value: "company", icon: mdiDomain, title: "شركة أو وفد", desc: "رحلة عمل أو وفد رسمي" },
          { value: "exhibition", icon: mdiStorefrontOutline, title: "معرض أو فعالية", desc: "تنظيم زيارة أو مشاركة في معرض" },
        ]
      : [
          { value: "individual", icon: mdiAccountMultipleOutline, title: "Individual or family", desc: "A private trip for you and your family" },
          { value: "group", icon: mdiAccountGroupOutline, title: "Group", desc: "Friends or a group of 6 people or more" },
          { value: "company", icon: mdiDomain, title: "Company or delegation", desc: "A business trip or official delegation" },
          { value: "exhibition", icon: mdiStorefrontOutline, title: "Exhibition or event", desc: "Organize a visit or take part in an expo" },
        ]
  );

  // ---- Section 2: where & when -----------------------------------------
  const destinations = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "alula", label: "العلا" },
          { value: "riyadh", label: "الرياض" },
          { value: "makkah", label: "مكة والمدينة" },
          { value: "jeddah", label: "جدة" },
          { value: "abha", label: "أبها والجنوب" },
          { value: "east", label: "المنطقة الشرقية" },
        ]
      : [
          { value: "alula", label: "AlUla" },
          { value: "riyadh", label: "Riyadh" },
          { value: "makkah", label: "Makkah & Madinah" },
          { value: "jeddah", label: "Jeddah" },
          { value: "abha", label: "Abha & the South" },
          { value: "east", label: "Eastern Province" },
        ]
  );

  // Month options: the current month and the following 11, generated from
  // today's date (so they roll over the year boundary on their own) and named
  // with the Gregorian calendar in the active locale ("ديسمبر 2026").
  const dates = computed<RequestOption[]>(() => {
    const fmtMonth = new Intl.DateTimeFormat(dateLocaleTag(locale.value), {
      month: "long",
      year: "numeric",
      numberingSystem: "latn",
    });
    const now = new Date();
    return Array.from({ length: MONTH_OPTIONS }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      return { value: monthValue(d), label: fmtMonth.format(d) };
    });
  });

  const dateModes = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "specific", label: "تواريخ محددة" },
          { value: "flexible", label: "مرن ± 3 أيام" },
        ]
      : [
          { value: "specific", label: "Specific dates" },
          { value: "flexible", label: "Flexible ± 3 days" },
        ]
  );

  const durations = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "d1", label: "يوم واحد" },
          { value: "d3", label: "3 أيام / ليلتين" },
          { value: "d5", label: "5 أيام / 4 ليالٍ" },
          { value: "d7", label: "أسبوع" },
        ]
      : [
          { value: "d1", label: "One day" },
          { value: "d3", label: "3 days / 2 nights" },
          { value: "d5", label: "5 days / 4 nights" },
          { value: "d7", label: "A week" },
        ]
  );

  // Numeric head-counts, generated so the lists stay terse.
  const adultOptions = computed<RequestOption[]>(() =>
    Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
  );
  const childOptions = computed<RequestOption[]>(() =>
    Array.from({ length: 9 }, (_, i) => ({ value: i, label: String(i) }))
  );

  // ---- Section 3: budget & interests -----------------------------------
  const budgetSteps = [1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000];
  const budgetOptions = computed<RequestOption[]>(() =>
    budgetSteps.map((n) => ({
      value: n,
      label: ar.value ? `${fmt(n)} ر.س` : `SAR ${fmt(n)}`,
    }))
  );

  const interests = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "heritage", label: "تاريخية وتراثية" },
          { value: "nature", label: "طبيعة ومغامرات" },
          { value: "business", label: "ريادة الأعمال" },
          { value: "food", label: "طعام ومأكولات" },
          { value: "culture", label: "ثقافية وفنية" },
          { value: "shopping", label: "تسوق" },
          { value: "religious", label: "دينية" },
          { value: "wellness", label: "سياحة علاجية" },
        ]
      : [
          { value: "heritage", label: "History & heritage" },
          { value: "nature", label: "Nature & adventure" },
          { value: "business", label: "Entrepreneurship" },
          { value: "food", label: "Food & cuisine" },
          { value: "culture", label: "Culture & arts" },
          { value: "shopping", label: "Shopping" },
          { value: "religious", label: "Religious" },
          { value: "wellness", label: "Wellness tourism" },
        ]
  );

  // ---- Section 4: services ---------------------------------------------
  const services = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "stay", label: "إقامة", short: "إقامة" },
          { value: "transport", label: "مواصلات داخلية", short: "مواصلات" },
          { value: "guide", label: "مرشد سياحي", short: "مرشد" },
          { value: "experiences", label: "تجارب وأنشطة", short: "تجارب" },
          { value: "flights", label: "تذاكر طيران", short: "طيران" },
          { value: "meals", label: "وجبات", short: "وجبات" },
          { value: "medical", label: "مرافق طبي", short: "طبي" },
          { value: "photo", label: "تصوير", short: "تصوير" },
        ]
      : [
          { value: "stay", label: "Accommodation", short: "Stay" },
          { value: "transport", label: "Local transport", short: "Transport" },
          { value: "guide", label: "Tour guide", short: "Guide" },
          { value: "experiences", label: "Experiences & activities", short: "Experiences" },
          { value: "flights", label: "Flight tickets", short: "Flights" },
          { value: "meals", label: "Meals", short: "Meals" },
          { value: "medical", label: "Medical escort", short: "Medical" },
          { value: "photo", label: "Photography", short: "Photo" },
        ]
  );

  // ---- Section 5: contact preference -----------------------------------
  const contactOptions = computed<RequestOption[]>(() =>
    ar.value
      ? [
          { value: "platform", label: "داخل المنصة" },
          { value: "call", label: "اتصال" },
          { value: "whatsapp", label: "واتساب" },
        ]
      : [
          { value: "platform", label: "On the platform" },
          { value: "call", label: "Phone call" },
          { value: "whatsapp", label: "WhatsApp" },
        ]
  );

  // ---- Stepper + reassurance checklist (content) -----------------------
  const steps = computed<string[]>(() =>
    ar.value
      ? ["نوع الطلب والتفاصيل", "استلام العروض", "المقارنة والقبول", "الدفع والتأكيد"]
      : ["Request type & details", "Receive offers", "Compare & accept", "Pay & confirm"]
  );

  const benefits = computed<string[]>(() =>
    ar.value
      ? [
          "الطلب مجاني وما يلزمك بشي",
          "تستلم 3 عروض أو أكثر خلال 48 ساعة",
          "كل العروض من جهات مرخّصة",
        ]
      : [
          "The request is free and commits you to nothing",
          "Receive 3 offers or more within 48 hours",
          "Every offer comes from a licensed provider",
        ]
  );

  // ---- Derived summary --------------------------------------------------
  const labelOf = (list: RequestOption[], value: string | number) =>
    list.find((o) => o.value === value)?.label ?? "";

  const summaryRows = computed<SummaryRow[]>(() => {
    const type = requestTypes.value.find((r) => r.value === form.value.requestType);
    const flexible = form.value.dateMode === "flexible";
    const dateLabel =
      labelOf(dates.value, form.value.date) +
      (flexible ? (ar.value ? " (مرن ± 3 أيام)" : " (flexible ± 3 days)") : "");

    const people = ar.value
      ? `${form.value.adults} بالغين · ${form.value.children} أطفال`
      : `${form.value.adults} adults · ${form.value.children} children`;

    const budget = ar.value
      ? `${fmt(form.value.budgetFrom)} – ${fmt(form.value.budgetTo)} ر.س`
      : `SAR ${fmt(form.value.budgetFrom)} – ${fmt(form.value.budgetTo)}`;

    const picked = form.value.services
      .map((v) => services.value.find((s) => s.value === v))
      .filter(Boolean)
      .map((s) => s!.short ?? s!.label)
      .join(" · ");

    return [
      { key: "type", label: t("request.summary.rows.type"), value: type?.title ?? "" },
      { key: "destination", label: t("request.summary.rows.destination"), value: labelOf(destinations.value, form.value.destination) },
      { key: "date", label: t("request.summary.rows.date"), value: dateLabel },
      { key: "people", label: t("request.summary.rows.people"), value: people },
      { key: "budget", label: t("request.summary.rows.budget"), value: budget },
      { key: "services", label: t("request.summary.rows.services"), value: picked || "—" },
    ];
  });

  // ---- Actions ----------------------------------------------------------
  const toggle = (key: "interests" | "services" | "contact", value: string) => {
    const list = form.value[key];
    form.value[key] = list.includes(value)
      ? list.filter((v) => v !== value)
      : [...list, value];
  };

  function submit() {
    // Single seam for the backend. For now the request is a client-only mock.
    // Replace with a `useApi()` POST (see app/composables/useApi.ts) when ready.
    if (import.meta.dev) console.info("[trip-request] submit", form.value);
  }

  return {
    form,
    requestTypes,
    destinations,
    dates,
    dateModes,
    durations,
    adultOptions,
    childOptions,
    budgetOptions,
    interests,
    services,
    contactOptions,
    steps,
    benefits,
    summaryRows,
    toggle,
    submit,
  };
}
