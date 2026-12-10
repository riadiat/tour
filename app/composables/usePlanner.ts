/**
 * State + content for the "Plan your trip" page (`/plan`).
 *
 * Mirrors the project convention (composables + `useState`, no Pinia): the
 * user's selections live in one SSR-safe `useState` bag so every `Plan*`
 * component can read/write the same form without prop-drilling, while the
 * option lists are localized `computed`s co-located here (same pattern as
 * `useTourDetail`). Reusable chrome labels stay in i18n (`plan.*`).
 *
 * Destinations are the API's planner cities (`tours/home → planner`), and the
 * interest values are the API's tour categories, so a selection maps straight
 * onto `GET tours/schedule` (see `usePlanSuggestions`) and onto the `/request`
 * form (see `requestLink`).
 */
import {
  mdiMapMarkerOutline,
  mdiCalendarBlankOutline,
  mdiAccountOutline,
  mdiWalletOutline,
  mdiTagOutline,
} from "@mdi/js";
import type { Paginated, TourCardData } from "~/types";

export interface PlanOption {
  value: string;
  label: string;
  /** Short form used in the compact request summary (falls back to label). */
  short?: string;
}

export interface BudgetPreset {
  value: string;
  label: string;
  min: number;
  max: number;
}

/** A real tour from `tours/schedule`, with the criteria it was verified to meet. */
export interface PlanSuggestion {
  id: number;
  image: string;
  tags: string[];
  title: string;
  location: string;
  duration: string;
  /** Labels of the request criteria this tour actually meets. */
  reasons: string[];
  price: number;
}

export interface PlanStep {
  title: string;
  sub: string;
}

export interface SummaryChip {
  key: string;
  label: string;
  icon: string;
  removable: boolean;
}

/** Slider bounds — budgets are capped at this for the visual range track. */
export const BUDGET_MIN = 0;
export const BUDGET_MAX = 5000;

interface PlannerForm {
  prompt: string;
  duration: string;
  people: string;
  date: string;
  destination: string;
  budgetMin: number;
  budgetMax: number;
  interests: string[];
}

// ---- Criteria helpers (pure) ---------------------------------------------

/** Planner duration → the `/request` form's duration value (API `durations[]`). */
const REQUEST_DURATION: Record<string, string> = {
  dhalf: "one_day",
  d1_3: "1_3",
  d4_7: "4_7",
  dweek: "over_week",
};

/** Longest tour (in hours) that fits each planner duration; null ⇒ any length. */
const DURATION_MAX_HOURS: Record<string, number | null> = {
  dhalf: 6,
  d1_3: 3 * 24,
  d4_7: 7 * 24,
  dweek: null,
};

/**
 * A tour's display duration ("3 ساعات", "يومان / ليلة", "2 days") in hours.
 * The API only sends this label, so it is parsed; null when it can't be read.
 */
export function durationHours(label?: string | null): number | null {
  if (!label) return null;
  const s = label.toLowerCase();
  const num = (re: RegExp) => {
    const m = s.match(re);
    return m ? Number(m[1]) : null;
  };
  // Longest unit first: "يومان / ليلة" is two days, not one night.
  const weeks = num(/(\d+)\s*(?:أسبوع|اسبوع|أسابيع|week)/) ?? (/أسبوع|اسبوع|\bweek\b/.test(s) ? 1 : null);
  if (weeks !== null) return weeks * 7 * 24;
  const days = num(/(\d+)\s*(?:يوم|أيام|ايام|day)/) ?? (/يومان|يومين/.test(s) ? 2 : /يوم|\bday\b/.test(s) ? 1 : null);
  if (days !== null) return days * 24;
  return num(/(\d+(?:\.\d+)?)\s*(?:ساع|hour|hr)/) ?? (/ساعتان|ساعتين/.test(s) ? 2 : /ساعة|\bhour\b/.test(s) ? 1 : null);
}

/** Today in Riyadh as "YYYY-MM-DD". */
function riyadhIsoToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIME_ZONE }).format(new Date());
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/**
 * The planner's date choice as a date window ("YYYY-MM-DD"), or null when it
 * sets none ("specific" has no date picker on this page).
 *  - flex_dec / flex_jan → the next such month, from today if it's the current one
 *  - weekend → the coming Friday–Saturday (today included when it's the weekend)
 */
export function plannerDateWindow(choice: string): { from: string; to: string; month?: string } | null {
  const today = riyadhIsoToday();
  const [y, m, d] = today.split("-").map(Number) as [number, number, number];
  const monthWindow = (target: number) => {
    const year = m <= target ? y : y + 1;
    const first = new Date(Date.UTC(year, target - 1, 1));
    const last = new Date(Date.UTC(year, target, 0));
    const from = isoDay(first) < today ? today : isoDay(first);
    return { from, to: isoDay(last), month: isoDay(first).slice(0, 7) };
  };
  if (choice === "flex_dec") return monthWindow(12);
  if (choice === "flex_jan") return monthWindow(1);
  if (choice === "weekend") {
    const now = new Date(Date.UTC(y, m - 1, d));
    const dow = now.getUTCDay(); // 5 = Friday, 6 = Saturday
    const friday = new Date(now);
    if (dow === 6) friday.setUTCDate(d - 1);
    else friday.setUTCDate(d + ((5 - dow + 7) % 7));
    const saturday = new Date(friday);
    saturday.setUTCDate(friday.getUTCDate() + 1);
    return { from: isoDay(friday) < today ? today : isoDay(friday), to: isoDay(saturday) };
  }
  return null;
}

export function usePlanner() {
  const { locale } = useI18n();
  const ar = computed(() => locale.value === "ar");
  const localePath = useLocalePath();
  const { data: home } = useToursHome();

  // Shared, SSR-safe selection state. Defaults mirror the Figma mock; no
  // destination is preselected (the cities come from the API).
  const form = useState<PlannerForm>("planner-form", () => ({
    prompt: "",
    duration: "d1_3",
    people: "p3",
    date: "flex_dec",
    destination: "",
    budgetMin: 500,
    budgetMax: 1500,
    interests: ["entrepreneurship", "heritage"],
  }));

  const fmt = (n: number) => n.toLocaleString("en-US");

  // ---- Option lists (content → localized here) --------------------------
  const durations = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "dhalf", label: "نصف يوم" },
          { value: "d1_3", label: "يوم إلى 3 أيام" },
          { value: "d4_7", label: "4 إلى 7 أيام" },
          { value: "dweek", label: "أكثر من أسبوع" },
        ]
      : [
          { value: "dhalf", label: "Half a day" },
          { value: "d1_3", label: "1 to 3 days" },
          { value: "d4_7", label: "4 to 7 days" },
          { value: "dweek", label: "More than a week" },
        ]
  );

  const people = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "p1", label: "شخص واحد" },
          { value: "p2", label: "شخصان" },
          { value: "p3", label: "3 أشخاص" },
          { value: "p4", label: "4 أشخاص" },
          { value: "p5", label: "5 أشخاص أو أكثر" },
        ]
      : [
          { value: "p1", label: "1 person" },
          { value: "p2", label: "2 people" },
          { value: "p3", label: "3 people" },
          { value: "p4", label: "4 people" },
          { value: "p5", label: "5 people or more" },
        ]
  );

  const dates = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "flex_dec", label: "مرن — خلال ديسمبر", short: "ديسمبر" },
          { value: "flex_jan", label: "مرن — خلال يناير", short: "يناير" },
          { value: "weekend", label: "عطلة نهاية الأسبوع", short: "عطلة أسبوع" },
          { value: "specific", label: "تاريخ محدد", short: "تاريخ محدد" },
        ]
      : [
          { value: "flex_dec", label: "Flexible — during December", short: "December" },
          { value: "flex_jan", label: "Flexible — during January", short: "January" },
          { value: "weekend", label: "This weekend", short: "Weekend" },
          { value: "specific", label: "A specific date", short: "Specific date" },
        ]
  );

  // The API's planner cities (ids the tours / request endpoints accept),
  // led by "any destination".
  const destinations = computed<PlanOption[]>(() => [
    { value: "", label: ar.value ? "أي وجهة" : "Any destination" },
    ...(home.value?.planner?.destinations?.cities ?? []).map((c) => ({
      value: String(c.id),
      label: c.name,
    })),
  ]);

  // ---- Prompt quick-fill chips -----------------------------------------
  const promptSuggestions = computed<string[]>(() =>
    ar.value
      ? [
          "رحلة استجمام وعلاج",
          "زيارات شركات لرائدات الأعمال",
          "جولة تراثية للعائلة",
          "عطلة نهاية أسبوع قريبة",
        ]
      : [
          "A wellness & recovery trip",
          "Company visits to women entrepreneurs",
          "A heritage tour for the family",
          "A nearby weekend getaway",
        ]
  );

  // ---- Budget presets (ordered so the flexible one leads on the start) --
  const budgetPresets = computed<BudgetPreset[]>(() =>
    ar.value
      ? [
          { value: "flex", label: "ميزانيتي مرنة", min: BUDGET_MIN, max: BUDGET_MAX },
          { value: "gt3000", label: "أكثر من 3,000 ر.س", min: 3000, max: BUDGET_MAX },
          { value: "b1500_3000", label: "1,500 – 3,000 ر.س", min: 1500, max: 3000 },
          { value: "b500_1500", label: "500 – 1,500 ر.س", min: 500, max: 1500 },
          { value: "lt500", label: "أقل من 500 ر.س", min: BUDGET_MIN, max: 500 },
        ]
      : [
          { value: "flex", label: "My budget is flexible", min: BUDGET_MIN, max: BUDGET_MAX },
          { value: "gt3000", label: "Over SAR 3,000", min: 3000, max: BUDGET_MAX },
          { value: "b1500_3000", label: "SAR 1,500 – 3,000", min: 1500, max: 3000 },
          { value: "b500_1500", label: "SAR 500 – 1,500", min: 500, max: 1500 },
          { value: "lt500", label: "Under SAR 500", min: BUDGET_MIN, max: 500 },
        ]
  );

  /** Formatted current-budget range, e.g. "500 – 1,500 ر.س للشخص". */
  const budgetRangeLabel = computed(() =>
    ar.value
      ? `${fmt(form.value.budgetMin)} – ${fmt(form.value.budgetMax)} ر.س للشخص`
      : `SAR ${fmt(form.value.budgetMin)} – ${fmt(form.value.budgetMax)} per person`
  );

  // ---- Interests (multi-select) ----------------------------------------
  // Values are the API's tour categories (`categories[]`, request `interests`).
  const interestOptions = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "medical", label: "سياحة علاجية" },
          { value: "shopping", label: "تسوق ومعارض" },
          { value: "food", label: "طعام ومأكولات" },
          { value: "religious", label: "دينية" },
          { value: "culture_art", label: "ثقافية وفنية" },
          { value: "nature_adventure", label: "طبيعة ومغامرات" },
          { value: "entrepreneurship", label: "ريادة أعمال وزيارات مؤسسية", short: "ريادة أعمال" },
          { value: "heritage", label: "تاريخية وتراثية", short: "تراثية" },
        ]
      : [
          { value: "medical", label: "Wellness tourism" },
          { value: "shopping", label: "Shopping & expos" },
          { value: "food", label: "Food & cuisine" },
          { value: "religious", label: "Religious" },
          { value: "culture_art", label: "Culture & arts" },
          { value: "nature_adventure", label: "Nature & adventure" },
          { value: "entrepreneurship", label: "Entrepreneurship & corporate visits", short: "Business" },
          { value: "heritage", label: "History & heritage", short: "Heritage" },
        ]
  );

  // ---- Process steps ----------------------------------------------------
  const steps = computed<PlanStep[]>(() =>
    ar.value
      ? [
          { title: "قل لنا وش في بالك", sub: "الوجهة والميزانية والاهتمامات" },
          { title: "نقترح أو نجمع عروض", sub: "جولات جاهزة أو عروض مرشدات وشركات" },
          { title: "راجع واختر", sub: "قارن السعر والبرنامج" },
          { title: "أكّد وادفع", sub: "بعد التأكد من التوفر" },
        ]
      : [
          { title: "Tell us what you want", sub: "Destination, budget and interests" },
          { title: "We suggest or gather offers", sub: "Ready tours or guide & company offers" },
          { title: "Review and choose", sub: "Compare price and programme" },
          { title: "Confirm and pay", sub: "After availability is confirmed" },
        ]
  );

  // ---- Compact request summary (derived from the current selections) ----
  const findLabel = (list: PlanOption[], value: string) =>
    list.find((o) => o.value === value);

  const requestSummary = computed<SummaryChip[]>(() => {
    const chips: SummaryChip[] = [];
    const dest = findLabel(destinations.value, form.value.destination);
    if (dest) chips.push({ key: "destination", label: dest.label, icon: mdiMapMarkerOutline, removable: true });

    const date = findLabel(dates.value, form.value.date);
    if (date) chips.push({ key: "date", label: date.short ?? date.label, icon: mdiCalendarBlankOutline, removable: true });

    const pax = findLabel(people.value, form.value.people);
    if (pax) chips.push({ key: "people", label: pax.label, icon: mdiAccountOutline, removable: true });

    chips.push({ key: "budget", label: budgetRangeLabel.value, icon: mdiWalletOutline, removable: true });

    for (const value of form.value.interests) {
      const opt = findLabel(interestOptions.value, value);
      if (opt) chips.push({ key: `interest-${value}`, label: opt.short ?? opt.label, icon: mdiTagOutline, removable: true });
    }
    return chips;
  });

  // ---- Actions ----------------------------------------------------------
  function applyPrompt(text: string) {
    form.value.prompt = text;
  }

  function selectBudget(preset: BudgetPreset) {
    form.value.budgetMin = preset.min;
    form.value.budgetMax = preset.max;
  }

  /** Which preset (if any) matches the current min/max — drives chip state. */
  const activeBudget = computed(
    () =>
      budgetPresets.value.find(
        (p) => p.min === form.value.budgetMin && p.max === form.value.budgetMax
      )?.value ?? null
  );

  function toggleInterest(value: string) {
    const list = form.value.interests;
    form.value.interests = list.includes(value)
      ? list.filter((v) => v !== value)
      : [...list, value];
  }

  function removeSummaryChip(key: string) {
    if (key.startsWith("interest-")) {
      toggleInterest(key.replace("interest-", ""));
    }
    // Destination / date / people / budget are required selections, so the
    // × is a no-op on them for now (kept for visual parity with the design).
  }

  /** People option ("p3") → head-count; "p5" means 5 or more. */
  const partySize = computed(() => Number(form.value.people.replace(/\D/g, "")) || 1);

  /**
   * `/request`, prefilled with this request (read by `useTripRequest`'s
   * `prefillFromPlan`), so the visitor doesn't retype it.
   */
  const requestLink = computed(() => {
    const f = form.value;
    const win = plannerDateWindow(f.date);
    const query: Record<string, string> = { from: "plan", adults: String(partySize.value) };
    if (f.destination) query.destination = f.destination;
    if (win?.month) query.month = win.month;
    else if (win) {
      query.date_from = win.from;
      query.date_to = win.to;
    }
    const duration = REQUEST_DURATION[f.duration];
    if (duration) query.duration = duration;
    if (f.budgetMin > BUDGET_MIN) query.budget_from = String(f.budgetMin);
    if (f.budgetMax < BUDGET_MAX) query.budget_to = String(f.budgetMax);
    if (f.interests.length) query.interests = f.interests.join(",");
    if (f.prompt.trim()) query.notes = f.prompt.trim();
    return localePath({ path: "/request", query });
  });

  return {
    form,
    durations,
    people,
    dates,
    destinations,
    promptSuggestions,
    budgetPresets,
    budgetRangeLabel,
    activeBudget,
    interestOptions,
    steps,
    requestSummary,
    partySize,
    requestLink,
    applyPrompt,
    selectBudget,
    toggleInterest,
    removeSummaryChip,
  };
}

/** Set once "Suggest trips for me" is pressed; the results section shows from then on. */
export const usePlanSubmitted = () => useState("planner-submitted", () => false);

/**
 * Real tours for the current request, from the same `GET tours/schedule`
 * endpoint the /tours list and the home search use:
 *  - destination → `city_ids[]`
 *  - interests   → `categories[]` (any of them)
 *  - budget      → `price_max` (a cheaper tour is still within budget)
 *  - date        → `date_from` / `date_to` (the API moves a recurring tour to
 *                  its next session in the window and drops it otherwise)
 *  - people      → client-side, against `seats_remaining` when the API sends it
 *  - duration    → client-side, against the tour's parsed `duration` label
 *
 * Every returned tour meets the criteria it could be checked against. They are
 * ranked by how many criteria were actually verified (a tour whose duration or
 * seats are unknown ranks below one where they're confirmed), then by date.
 * No match percentage is shown: the reasons list says what matched.
 *
 * Call only from a component mounted after the first submit (client-side).
 */
export function usePlanSuggestions() {
  const api = useApi();
  const { t, locale } = useI18n();
  const { form, partySize } = usePlanner();

  const params = computed(() => {
    const f = form.value;
    const win = plannerDateWindow(f.date);
    return {
      "city_ids[]": f.destination ? [Number(f.destination)] : undefined,
      "categories[]": f.interests.length ? f.interests : undefined,
      price_max: f.budgetMax < BUDGET_MAX ? f.budgetMax : undefined,
      date_from: win?.from,
      date_to: win?.to,
      sort: "soonest",
      per_page: 50,
    };
  });

  const { data, status, error, refresh } = useAsyncData(
    "planner-suggestions",
    () => api<Paginated<TourCardData>>("tours/schedule", { params: params.value }),
    { watch: [params, locale], server: false }
  );

  const suggestions = computed<PlanSuggestion[]>(() => {
    const f = form.value;
    const maxHours = DURATION_MAX_HOURS[f.duration] ?? null;
    const ranked: { item: PlanSuggestion; score: number; date: string }[] = [];

    for (const tour of data.value?.data ?? []) {
      const price = Number(tour.price ?? 0);
      const category = typeof tour.category === "string" ? null : tour.category;
      const hours = durationHours(tour.duration);
      const seats = tour.seats_remaining;

      // Hard checks the API can't do (or might not have applied).
      if (f.budgetMax < BUDGET_MAX && price > f.budgetMax) continue;
      if (f.interests.length && category && !f.interests.includes(category.value)) continue;
      if (maxHours !== null && hours !== null && hours > maxHours) continue;
      if (seats != null && seats < partySize.value) continue;

      // What we could actually confirm, in display order.
      const reasons: string[] = [];
      if (f.interests.length && category) reasons.push(category.label);
      if (f.budgetMax < BUDGET_MAX && price > 0) reasons.push(t("plan.suggestions.reasons.budget"));
      if (f.duration && hours !== null) reasons.push(t("plan.suggestions.reasons.duration"));
      if (seats != null) reasons.push(t("plan.suggestions.reasons.seats", { count: partySize.value }, partySize.value));
      if (f.date && plannerDateWindow(f.date) && tour.date_from) reasons.push(t("plan.suggestions.reasons.date"));

      ranked.push({
        score: reasons.length,
        date: tour.date_from ?? "",
        item: {
          id: tour.id,
          image: tour.image,
          tags: [category?.label, tour.attendance?.label].filter(Boolean) as string[],
          title: tour.title,
          location: tour.location ?? "",
          duration: tour.duration ?? "",
          reasons,
          price,
        },
      });
    }

    return ranked
      .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
      .map((r) => r.item);
  });

  const pending = computed(() => status.value === "pending" || status.value === "idle");

  return { suggestions, pending, error, refresh };
}
