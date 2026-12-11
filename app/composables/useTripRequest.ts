/**
 * State, options and submission for the "Request your trip" page (`/request`).
 *
 * Follows the project convention (composables + `useState`, no Pinia): the
 * form, its field errors and the send status each live in one SSR-safe
 * `useState` bag, so every `Request*` component reads/writes the same state
 * without prop-drilling.
 *
 * Backend contract (backend reply in tours-website-frontend.md §4):
 *  - Options: `GET tours/trip-requests/options` (public) → destinations
 *    (`cities[] { id, name }`), `durations[]`, `interests[]` and
 *    `custom_request { types, services, contact_methods }`, each `{ value, label }`.
 *    The selects use those values as-is, so what we send is what the API accepts.
 *  - Submit: `POST tours/trip-requests` 🔒 (guests get 401: login is required).
 *    It accepts our field names and maps them onto its own: `destination_id` →
 *    `city_id`, `date` → `date_from`, `date_mode: "flexible"` →
 *    `dates_flexible`. Flexible sends `month` ("2027-01", offer cycle
 *    2026-12-10 §2.3); "specific dates" sends `date_from` + `date_to` with
 *    `date_mode: "exact"` (which 422s without `date_from`). Also `budget_from/to` → `budget_min/max`, `name` →
 *    `contact_name`, `phone_code + phone` → `contact_phone`,
 *    `contact_channels[0]` → `contact_method`. `type` and `adults` are required.
 *    The response carries `reference` (= `code`) and `offers_deadline`.
 */
import {
  mdiAccountGroupOutline,
  mdiAccountMultipleOutline,
  mdiDomain,
  mdiStorefrontOutline,
} from "@mdi/js";
import { parseAuthError } from "~/composables/useAuthApi";

export interface RequestOption {
  value: string | number;
  label: string;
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

/** "" ⇒ nothing chosen yet. */
type Choice = string;

interface TripRequestForm {
  requestType: Choice;
  /** A city id from the options (sent as `destination_id`). */
  destination: Choice;
  /** Month, "2026-12" (flexible mode). */
  date: Choice;
  dateMode: "specific" | "flexible";
  /** Specific mode: first and last day, "YYYY-MM-DD". */
  dateFrom: string;
  dateTo: string;
  adults: number;
  children: number;
  duration: Choice;
  budgetFrom: number | "";
  budgetTo: number | "";
  interests: string[];
  services: string[];
  notes: string;
  name: string;
  phone: string;
  /** One preferred channel (the API stores a single `contact_method`). */
  contact: Choice;
}

export type TripRequestField = keyof TripRequestForm;

interface TripRequestStatus {
  /** Set by the first submit: from then on fields re-validate as they change. */
  attempted: boolean;
  sending: boolean;
  /** Banner message: a backend message that has no field to sit under. */
  formError: string | null;
  /** The created request, once sent. */
  result: { reference: string; deadline: string | null } | null;
}

interface ApiOption {
  value: string;
  label: string;
}
interface TripRequestOptions {
  destinations?: { cities?: { id: number; name: string }[] };
  durations?: ApiOption[];
  interests?: ApiOption[];
  custom_request?: { types?: ApiOption[]; services?: ApiOption[]; contact_methods?: ApiOption[] };
}

/** How many months ahead the "when" picker offers (current month included). */
const MONTH_OPTIONS = 12;
/** Field order on the page: the first invalid one gets scrolled to and focused. */
const FIELD_ORDER: TripRequestField[] = [
  "requestType", "destination", "date", "dateFrom", "dateTo", "adults", "children", "duration",
  "budgetFrom", "budgetTo", "interests", "services", "notes", "name", "phone", "contact",
];
/** API field (as in a 422 `errors` key) → form field. */
const API_FIELDS: Record<string, TripRequestField> = {
  type: "requestType",
  destination: "destination", destination_id: "destination", city_id: "destination",
  date: "date", month: "date", date_from: "dateFrom", date_to: "dateTo", date_mode: "date", dates_flexible: "date",
  adults: "adults", children: "children", duration: "duration",
  budget_from: "budgetFrom", budget_min: "budgetFrom", budget_to: "budgetTo", budget_max: "budgetTo",
  interests: "interests", services: "services", notes: "notes",
  name: "name", contact_name: "name",
  phone: "phone", phone_code: "phone", contact_phone: "phone",
  contact_channels: "contact", contact_method: "contact",
};
const DRAFT_KEY = "trip_request_draft";

/** Today in Riyadh as "YYYY-MM-DD" (the earliest trip date). */
function riyadhToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIME_ZONE }).format(new Date());
}

/** "2026-12" — stable option value for a calendar month. */
function monthValue(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Saudi mobile, national part only: 5XXXXXXXX (accepts 05…, 9665…, +9665…). */
function nationalPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00966")) d = d.slice(5);
  else if (d.startsWith("966")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}

/** The account's phone as typed in Saudi Arabia ("0500000001"); raw otherwise. */
function localPhone(code: unknown, phone: unknown) {
  const cc = String(code ?? "").replace(/\D/g, "");
  const national = nationalPhone(String(phone ?? ""));
  if ((!cc || cc === "966") && /^5\d{8}$/.test(national)) return `0${national}`;
  return String(phone ?? "");
}

export function useTripRequest() {
  const { t, locale } = useI18n();
  const ar = computed(() => locale.value === "ar");
  const fmt = (n: number) => n.toLocaleString("en-US");
  const api = useApi();
  const localePath = useLocalePath();
  const { user, isAuthenticated } = useAuth();

  // Starts with nothing chosen for what only the visitor can decide (type,
  // destination, date, budget, interests, services); head-counts get a sane
  // default. Name / phone come from the signed-in account (loaded during SSR).
  const blankForm = (): TripRequestForm => ({
    requestType: "",
    destination: "",
    date: "",
    dateMode: "flexible",
    dateFrom: "",
    dateTo: "",
    adults: 2,
    children: 0,
    duration: "",
    budgetFrom: "",
    budgetTo: "",
    interests: [],
    services: [],
    notes: "",
    name: user.value?.name ?? "",
    phone: user.value ? localPhone(user.value.phone_code, user.value.phone) : "",
    contact: "",
  });
  const form = useState<TripRequestForm>("trip-request", blankForm);
  const errors = useState<Partial<Record<TripRequestField, string>>>("trip-request-errors", () => ({}));
  const status = useState<TripRequestStatus>("trip-request-status", () => ({
    attempted: false,
    sending: false,
    formError: null,
    result: null,
  }));

  // ---- Options (shared by every section; one request) --------------------
  const optionsReq = useAsyncData<TripRequestOptions | null>(
    () => `trip-request-options-${locale.value}`,
    async () => {
      try {
        return (await api<{ data: TripRequestOptions }>("tours/trip-requests/options")).data ?? null;
      } catch {
        return null;
      }
    },
    { dedupe: "defer" }
  );
  const opts = optionsReq.data;
  const optionsFailed = computed(() => optionsReq.status.value === "success" && !opts.value);
  const fromApi = (list?: ApiOption[]): RequestOption[] =>
    (list ?? []).map((o) => ({ value: o.value, label: o.label }));

  // ---- Section 1: request types ----------------------------------------
  // Icons and one-line descriptions are design content; the values match the
  // API's `custom_request.types` (and only the types it offers are shown).
  const requestTypes = computed<RequestType[]>(() => {
    const local: RequestType[] = ar.value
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
        ];
    const offered = opts.value?.custom_request?.types;
    if (!offered?.length) return local;
    return offered.map(
      (o) => local.find((l) => l.value === o.value) ?? { value: o.value, icon: mdiAccountGroupOutline, title: o.label, desc: "" }
    );
  });

  // ---- Section 2: where & when -----------------------------------------
  const destinations = computed<RequestOption[]>(() =>
    (opts.value?.destinations?.cities ?? []).map((c) => ({ value: String(c.id), label: c.name }))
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

  const durations = computed<RequestOption[]>(() => fromApi(opts.value?.durations));

  // Numeric head-counts, generated so the lists stay terse.
  const adultOptions = computed<RequestOption[]>(() =>
    Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
  );
  const childOptions = computed<RequestOption[]>(() =>
    Array.from({ length: 9 }, (_, i) => ({ value: i, label: String(i) }))
  );

  // ---- Section 3: budget & interests -----------------------------------
  const budgetSteps = [1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000];
  const budgetLabel = (n: number) => (ar.value ? `${fmt(n)} ر.س` : `SAR ${fmt(n)}`);
  // A budget carried over from /plan (e.g. 500) is offered too, so it shows.
  const budgetOptions = computed<RequestOption[]>(() => {
    const extra = [form.value.budgetFrom, form.value.budgetTo].filter(
      (n): n is number => n !== "" && !budgetSteps.includes(n)
    );
    return [...new Set([...budgetSteps, ...extra])]
      .sort((a, b) => a - b)
      .map((n) => ({ value: n, label: budgetLabel(n) }));
  });
  // "To" never offers less than "from".
  const budgetToOptions = computed<RequestOption[]>(() => {
    const from = form.value.budgetFrom;
    return from === "" ? budgetOptions.value : budgetOptions.value.filter((o) => Number(o.value) >= from);
  });

  const interests = computed<RequestOption[]>(() => fromApi(opts.value?.interests));

  // ---- Section 4: services ---------------------------------------------
  const services = computed<RequestOption[]>(() => fromApi(opts.value?.custom_request?.services));

  // ---- Section 5: contact preference -----------------------------------
  const contactOptions = computed<RequestOption[]>(() => fromApi(opts.value?.custom_request?.contact_methods));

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

  // ---- Derived summary (unchosen ⇒ "—") ---------------------------------
  const labelOf = (list: RequestOption[], value: string | number) =>
    list.find((o) => String(o.value) === String(value))?.label ?? "";

  const summaryRows = computed<SummaryRow[]>(() => {
    const f = form.value;
    const type = requestTypes.value.find((r) => r.value === f.requestType);
    const month = labelOf(dates.value, f.date);
    const day = (iso: string) =>
      formatDisplayDate(`${iso}T12:00:00+03:00`, locale.value, { day: "numeric", month: "long", year: "numeric" });
    const dateLabel =
      f.dateMode === "specific"
        ? f.dateFrom
          ? f.dateTo && f.dateTo !== f.dateFrom
            ? `${day(f.dateFrom)} – ${day(f.dateTo)}`
            : day(f.dateFrom)
          : ""
        : month
          ? month + (ar.value ? " (مرن ± 3 أيام)" : " (flexible ± 3 days)")
          : "";

    const people = partyLabel(t, f.adults, f.children);

    let budget = "";
    if (f.budgetFrom !== "" && f.budgetTo !== "") {
      budget = ar.value
        ? `${fmt(f.budgetFrom)} – ${fmt(f.budgetTo)} ر.س`
        : `SAR ${fmt(f.budgetFrom)} – ${fmt(f.budgetTo)}`;
    } else if (f.budgetFrom !== "") {
      budget = ar.value ? `من ${budgetLabel(f.budgetFrom)}` : `From ${budgetLabel(f.budgetFrom)}`;
    } else if (f.budgetTo !== "") {
      budget = ar.value ? `حتى ${budgetLabel(f.budgetTo)}` : `Up to ${budgetLabel(f.budgetTo)}`;
    }

    const picked = f.services
      .map((v) => labelOf(services.value, v))
      .filter(Boolean)
      .join(" · ");

    return [
      { key: "type", label: t("request.summary.rows.type"), value: type?.title || "—" },
      { key: "destination", label: t("request.summary.rows.destination"), value: labelOf(destinations.value, f.destination) || "—" },
      { key: "date", label: t("request.summary.rows.date"), value: dateLabel || "—" },
      { key: "people", label: t("request.summary.rows.people"), value: people },
      { key: "budget", label: t("request.summary.rows.budget"), value: budget || "—" },
      { key: "services", label: t("request.summary.rows.services"), value: picked || "—" },
    ];
  });

  // ---- Validation ---------------------------------------------------------
  const rules: Partial<Record<TripRequestField, () => string | undefined>> = {
    requestType: () => (form.value.requestType ? undefined : t("request.errors.type")),
    destination: () => (form.value.destination ? undefined : t("request.errors.destination_required")),
    // Specific dates: a from/to range, not in the past (Riyadh's today).
    dateFrom: () => {
      const f = form.value;
      if (f.dateMode !== "specific") return undefined;
      if (!f.dateFrom) return t("request.errors.required");
      return f.dateFrom < riyadhToday() ? t("request.errors.date_past") : undefined;
    },
    dateTo: () => {
      const f = form.value;
      if (f.dateMode !== "specific") return undefined;
      if (!f.dateTo) return t("request.errors.required");
      return f.dateFrom && f.dateTo < f.dateFrom ? t("request.errors.date_range") : undefined;
    },
    adults: () => (form.value.adults >= 1 ? undefined : t("request.errors.required")),
    budgetTo: () => {
      const { budgetFrom: from, budgetTo: to } = form.value;
      return from !== "" && to !== "" && from > to ? t("request.errors.budget_range") : undefined;
    },
    name: () => {
      const n = form.value.name.trim();
      if (!n) return t("request.errors.required");
      return n.length >= 2 ? undefined : t("request.errors.name_short");
    },
    phone: () => {
      if (!form.value.phone.trim()) return t("request.errors.required");
      return /^5\d{8}$/.test(nationalPhone(form.value.phone)) ? undefined : t("request.errors.phone");
    },
  };

  /** Re-run one rule (no rule ⇒ only clears a stale server error). */
  function validateField(field: TripRequestField) {
    const msg = rules[field]?.();
    errors.value = { ...errors.value, [field]: msg };
    return !msg;
  }
  /** Validate every rule; true when the form can be sent. */
  function validateAll() {
    const next: Partial<Record<TripRequestField, string>> = {};
    for (const [field, rule] of Object.entries(rules) as [TripRequestField, () => string | undefined][]) {
      const msg = rule();
      if (msg) next[field] = msg;
    }
    errors.value = next;
    return Object.keys(next).length === 0;
  }

  /** Scroll the first invalid field into view and focus it. */
  function focusFirstError() {
    if (!import.meta.client) return;
    const first = FIELD_ORDER.find((f) => errors.value[f]);
    if (!first) return;
    nextTick(() => {
      const box = document.querySelector<HTMLElement>(`[data-field="${first}"]`);
      if (!box) return;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      const target = box.matches("input, select, textarea, button")
        ? box
        : box.querySelector<HTMLElement>("input, select, textarea, button");
      target?.focus({ preventScroll: true });
    });
  }

  // ---- Draft kept across the login detour (tab-scoped) -------------------
  function saveDraft() {
    if (import.meta.client) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form.value));
  }
  function clearDraft() {
    if (import.meta.client) sessionStorage.removeItem(DRAFT_KEY);
  }
  /** Bring back a draft saved before the login redirect (call on mount). */
  function restoreDraft() {
    if (!import.meta.client) return false;
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Partial<TripRequestForm> | null;
      if (!saved) return false;
      const merged = { ...form.value, ...saved };
      // The account's details fill what the guest left empty.
      if (!merged.name && user.value?.name) merged.name = user.value.name;
      if (!merged.phone && user.value) merged.phone = localPhone(user.value.phone_code, user.value.phone);
      form.value = merged;
      return true;
    } catch {
      clearDraft();
      return false;
    }
  }

  /**
   * Prefill from the "Plan your trip" hand-off (`/request?from=plan&…`, built
   * by usePlanner's `requestLink`). Malformed values are skipped. True when
   * the query came from /plan.
   */
  function prefillFromPlan(query: Record<string, unknown>) {
    const one = (v: unknown) => (Array.isArray(v) ? v[0] : v);
    const str = (v: unknown) => (typeof one(v) === "string" ? (one(v) as string).trim() : "");
    if (str(query.from) !== "plan") return false;
    const f = { ...form.value };
    const int = (v: unknown) => (/^\d+$/.test(str(v)) ? Number(str(v)) : null);
    const day = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? str(v) : "");

    if (int(query.destination)) f.destination = str(query.destination);
    const adults = int(query.adults);
    if (adults) f.adults = Math.min(adults, 12);
    if (/^\d{4}-\d{2}$/.test(str(query.month))) {
      f.dateMode = "flexible";
      f.date = str(query.month);
    } else if (day(query.date_from)) {
      f.dateMode = "specific";
      f.dateFrom = day(query.date_from);
      f.dateTo = day(query.date_to) || f.dateFrom;
    }
    if (str(query.duration)) f.duration = str(query.duration);
    const from = int(query.budget_from);
    const to = int(query.budget_to);
    if (from !== null) f.budgetFrom = from;
    if (to !== null) f.budgetTo = to;
    const interests = str(query.interests).split(",").map((v) => v.trim()).filter(Boolean);
    if (interests.length) f.interests = interests;
    if (str(query.notes)) f.notes = str(query.notes).slice(0, 2000);
    form.value = f;
    return true;
  }

  /** Fill name / phone from the account where still empty (kept editable). */
  function prefillContact() {
    const u = user.value;
    if (!u) return;
    if (!form.value.name) form.value.name = u.name ?? "";
    if (!form.value.phone) form.value.phone = localPhone(u.phone_code, u.phone);
  }

  // ---- Actions ----------------------------------------------------------
  const toggle = (key: "interests" | "services", value: string) => {
    const list = form.value[key];
    form.value[key] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  };
  const pickContact = (value: string) => {
    form.value.contact = form.value.contact === value ? "" : value;
  };

  /** The POST body, in the field names the API accepts (see the header). */
  function payload() {
    const f = form.value;
    return {
      type: f.requestType,
      destination_id: Number(f.destination),
      // Exact dates need `date_from` (422 without it); a flexible request
      // sends its month ("2027-01"), which alone makes it flexible.
      ...(f.dateMode === "specific"
        ? f.dateFrom
          ? { date_from: f.dateFrom, date_to: f.dateTo || f.dateFrom, date_mode: "exact" }
          : {}
        : f.date
          ? { month: f.date, date_mode: "flexible" }
          : {}),
      adults: f.adults,
      children: f.children,
      ...(f.duration ? { duration: f.duration } : {}),
      ...(f.budgetFrom !== "" ? { budget_from: f.budgetFrom } : {}),
      ...(f.budgetTo !== "" ? { budget_to: f.budgetTo } : {}),
      interests: f.interests,
      services: f.services,
      ...(f.notes.trim() ? { notes: f.notes.trim() } : {}),
      name: f.name.trim().replace(/\s+/g, " "),
      phone_code: "+966",
      phone: nationalPhone(f.phone),
      ...(f.contact ? { contact_channels: [f.contact] } : {}),
    };
  }

  async function submit() {
    if (status.value.sending) return;
    status.value.formError = null;
    status.value.attempted = true;
    if (!validateAll()) return focusFirstError();

    // The API only takes requests from signed-in accounts (guests get 401).
    // Keep the form, sign in, and come back to it here.
    if (!isAuthenticated.value) {
      saveDraft();
      return navigateTo(localePath({ path: "/login", query: { redirect: localePath("/request") } }));
    }

    status.value.sending = true;
    try {
      const res = await api<{ data?: { reference?: string; code?: string; offers_deadline?: string | null } }>(
        "tours/trip-requests",
        { method: "POST", body: payload() }
      );
      const d = res?.data ?? {};
      status.value.result = { reference: d.reference ?? d.code ?? "", deadline: d.offers_deadline ?? null };
      clearDraft();
      // The account page lists the new request: drop its cached copies.
      clearNuxtData(["my-trip-requests", "my-dashboard"]);
      if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      const { status: code, message, fields } = parseAuthError(e);
      if (code === 401) saveDraft(); // the API plugin sends an expired session to /login
      const next: Partial<Record<TripRequestField, string>> = {};
      let unplaced: string | null = null;
      for (const [key, msg] of Object.entries(fields)) {
        const field = API_FIELDS[key.split(".")[0]!];
        if (field) next[field] = next[field] ?? msg;
        else unplaced = unplaced ?? msg;
      }
      errors.value = next;
      const placedAll = Object.keys(fields).length > 0 && !unplaced;
      status.value.formError = placedAll ? null : (unplaced ?? message ?? t("request.errors.generic"));
      focusFirstError();
    } finally {
      status.value.sending = false;
    }
  }

  /** Start over after a successful send. */
  function reset() {
    form.value = blankForm();
    errors.value = {};
    status.value = { attempted: false, sending: false, formError: null, result: null };
  }

  return {
    form,
    errors,
    status,
    optionsFailed,
    requestTypes,
    destinations,
    dates,
    dateModes,
    minDate: riyadhToday,
    durations,
    adultOptions,
    childOptions,
    budgetOptions,
    budgetToOptions,
    interests,
    services,
    contactOptions,
    steps,
    benefits,
    summaryRows,
    toggle,
    pickContact,
    validateField,
    validateAll,
    restoreDraft,
    prefillFromPlan,
    prefillContact,
    submit,
    reset,
  };
}
