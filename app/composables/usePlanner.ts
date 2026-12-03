/**
 * State + sample content for the "Plan your trip" page (`/plan`).
 *
 * Mirrors the project convention (composables + `useState`, no Pinia): the
 * user's selections live in one SSR-safe `useState` bag so every `Plan*`
 * component can read/write the same form without prop-drilling, while the
 * option lists and demo suggestions are localized `computed`s co-located here
 * (same pattern as `useTourDetail`). Reusable chrome labels stay in i18n
 * (`plan.*`); only content — option labels, the matched tours — lives here.
 *
 * The shape is API-ready: swapping the suggestions for a `useAsyncData` fetch
 * later is a drop-in change.
 */
import {
  mdiMapMarkerOutline,
  mdiCalendarBlankOutline,
  mdiAccountOutline,
  mdiWalletOutline,
  mdiTagOutline,
} from "@mdi/js";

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

export interface PlanSuggestion {
  id: string;
  image: string;
  match: number;
  tags: string[];
  title: string;
  provider: string;
  duration: string;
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

export function usePlanner() {
  const { locale } = useI18n();
  const ar = computed(() => locale.value === "ar");

  // Shared, SSR-safe selection state. Defaults mirror the Figma mock.
  const form = useState<PlannerForm>("planner-form", () => ({
    prompt: "",
    duration: "d1_3",
    people: "p3",
    date: "flex_dec",
    destination: "riyadh",
    budgetMin: 500,
    budgetMax: 1500,
    interests: ["business", "heritage"],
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

  const destinations = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "riyadh", label: "الرياض والمنطقة الوسطى" },
          { value: "makkah", label: "مكة والمدينة" },
          { value: "east", label: "المنطقة الشرقية" },
          { value: "alula", label: "العلا وتبوك" },
          { value: "asir", label: "عسير والجنوب" },
        ]
      : [
          { value: "riyadh", label: "Riyadh & the Central Region" },
          { value: "makkah", label: "Makkah & Madinah" },
          { value: "east", label: "Eastern Province" },
          { value: "alula", label: "AlUla & Tabuk" },
          { value: "asir", label: "Asir & the South" },
        ]
  );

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
  const interestOptions = computed<PlanOption[]>(() =>
    ar.value
      ? [
          { value: "wellness", label: "سياحة علاجية" },
          { value: "shopping", label: "تسوق ومعارض" },
          { value: "food", label: "طعام ومأكولات" },
          { value: "religious", label: "دينية" },
          { value: "culture", label: "ثقافية وفنية" },
          { value: "nature", label: "طبيعة ومغامرات" },
          { value: "business", label: "ريادة أعمال وزيارات مؤسسية", short: "ريادة أعمال" },
          { value: "heritage", label: "تاريخية وتراثية", short: "تراثية" },
        ]
      : [
          { value: "wellness", label: "Wellness tourism" },
          { value: "shopping", label: "Shopping & expos" },
          { value: "food", label: "Food & cuisine" },
          { value: "religious", label: "Religious" },
          { value: "culture", label: "Culture & arts" },
          { value: "nature", label: "Nature & adventure" },
          { value: "business", label: "Entrepreneurship & corporate visits", short: "Business" },
          { value: "heritage", label: "History & heritage", short: "Heritage" },
        ]
  );

  // ---- Process steps ----------------------------------------------------
  const steps = computed<PlanStep[]>(() =>
    ar.value
      ? [
          { title: "قولي وش في بالك", sub: "الوجهة والميزانية والاهتمامات" },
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

  // ---- Matched tours (sample results) ----------------------------------
  const suggestions = computed<PlanSuggestion[]>(() =>
    ar.value
      ? [
          {
            id: "diriyah",
            image: "/hero/diriyah.png",
            match: 95,
            tags: ["تاريخية وتراثية", "حضورية"],
            title: "جولة الدرعية التاريخية مع رائدات من حي الطريف",
            provider: "مرشدة: رهف محمد",
            duration: "يوم واحد",
            reasons: ["ضمن ميزانيتك", "تاريخية وتراثية", "لقاء رائدات أعمال"],
            price: 850,
          },
          {
            id: "majmaah",
            image: "/hero/hegra.png",
            match: 88,
            tags: ["تاريخية وتراثية", "حضورية"],
            title: "رحلة الرياض – المجمعة – الدوادمي",
            provider: "شركة: فلاورد للسياحة",
            duration: "3 أيام / ليلتان",
            reasons: ["ضمن ميزانيتك", "تراث + طبيعة", "إقامة مشمولة"],
            price: 1400,
          },
          {
            id: "corporate",
            image: "/hero/riyadh.png",
            match: 82,
            tags: ["ريادة أعمال", "حضورية"],
            title: "زيارات مؤسسية: مصانع ومشاريع نسائية في الرياض",
            provider: "شركة: رياديات للأعمال",
            duration: "يوم واحد",
            reasons: ["ضمن ميزانيتك", "ريادة أعمال", "مناسبة للمجموعات"],
            price: 600,
          },
        ]
      : [
          {
            id: "diriyah",
            image: "/hero/diriyah.png",
            match: 95,
            tags: ["History & heritage", "In-person"],
            title: "Historic Diriyah tour with pioneers from At-Turaif",
            provider: "Guide: Rahaf Mohammed",
            duration: "One day",
            reasons: ["Within your budget", "History & heritage", "Meet women entrepreneurs"],
            price: 850,
          },
          {
            id: "majmaah",
            image: "/hero/hegra.png",
            match: 88,
            tags: ["History & heritage", "In-person"],
            title: "Riyadh – Al-Majma'ah – Al-Duwadimi journey",
            provider: "Company: Floward Tourism",
            duration: "3 days / 2 nights",
            reasons: ["Within your budget", "Heritage + nature", "Accommodation included"],
            price: 1400,
          },
          {
            id: "corporate",
            image: "/hero/riyadh.png",
            match: 82,
            tags: ["Entrepreneurship", "In-person"],
            title: "Corporate visits: women-led factories & projects in Riyadh",
            provider: "Company: Riadiat Business",
            duration: "One day",
            reasons: ["Within your budget", "Entrepreneurship", "Great for groups"],
            price: 600,
          },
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
    suggestions,
    requestSummary,
    applyPrompt,
    selectBudget,
    toggleInterest,
    removeSummaryChip,
  };
}
