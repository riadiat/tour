import type {
  ChoiceOption,
  ListingKind,
  ProgramStop,
  ReadinessItem,
  TourDate,
} from "~/types/company";

/** Values of the "add tour" form. */
export interface TourFormValues {
  name: string;
  summary: string;
  city: string;
  duration: string;
  attendance: string;
  language: string;
  types: string[];
  audience: string[];
  dates: TourDate[];
  groupPrice: number;
  childPrice: number;
  hotel: string;
  hotelStars: string;
  nights: number;
  roomType: string;
  transport: string;
  pickup: string;
  meals: string[];
  services: string[];
}

/** Values of the "add experience" form. */
export interface ExperienceFormValues {
  name: string;
  summary: string;
  type: string;
  domains: string[];
  language: string;
  city: string;
  duration: string;
  location: string;
  presenter: string;
  hostRole: string;
  hostName: string;
  hostBio: string;
  age: string;
  groupSize: string;
  price: number;
  schedules: string[];
  cancellation: string;
  includes: string[];
  excludes: string[];
  linkedTours: string[];
  featured: string[];
}

/** Experiences may belong to at most this many domains. */
export const MAX_EXPERIENCE_DOMAINS = 2;

/**
 * Taxonomies, defaults and publish-readiness for the "add tour / experience"
 * screen (`/company/tours/new`). Taxonomies are server data in the long run,
 * so they live here (bilingual demo) rather than in i18n.
 */
export function useCompanyListing() {
  const lt = useLocaleText();
  const { t } = useI18n();

  const opt = (value: string, ar: string, en: string): ChoiceOption => ({ value, label: lt(ar, en) });

  const options = computed(() => ({
    tourTypes: [
      opt("religious", "دينية", "Religious"),
      opt("shopping", "تسوق", "Shopping"),
      opt("food", "طعام ومأكولات", "Food & cuisine"),
      opt("culture", "ثقافية وفنية", "Culture & arts"),
      opt("nature", "طبيعة ومغامرات", "Nature & adventure"),
      opt("business", "ريادة الأعمال", "Entrepreneurship"),
      opt("heritage", "التاريخية والتراثية", "History & heritage"),
      opt("medical", "سياحة علاجية", "Medical tourism"),
    ],
    audience: [
      opt("accessible", "ذوي الإعاقة", "Accessible"),
      opt("corporate", "الشركات والوفود", "Companies & delegations"),
      opt("seniors", "كبار السن", "Seniors"),
      opt("families", "العائلات", "Families"),
    ],
    transport: [
      opt("bus", "باص", "Bus"),
      opt("van", "فان", "Van"),
      opt("4x4", "دفع رباعي", "4x4"),
      opt("private", "سيارة خاصة", "Private car"),
      opt("none", "بدون نقل", "No transport"),
    ],
    meals: [
      opt("breakfast", "فطور", "Breakfast"),
      opt("lunch", "غداء", "Lunch"),
      opt("dinner", "عشاء", "Dinner"),
      opt("coffee", "قهوة وتمر", "Coffee & dates"),
    ],
    hotelStars: ["5", "4", "3", "2", "1"].map((n) => ({ value: n, title: "★".repeat(Number(n)) })),
    platformServices: [
      opt("najdi-dinner", "عشاء نجدي — طاهية من رياديات (مثال)", "Najdi dinner — Riadiat chef (example)"),
      opt("photo", "تصوير الرحلة — مصورة من رياديات (مثال)", "Trip photography — Riadiat photographer (example)"),
    ],
    experienceTypes: [
      opt("evening", "أمسية", "Evening"),
      opt("visit", "زيارة", "Visit"),
      opt("course", "دورة", "Course"),
      opt("meetup", "لقاء", "Meetup"),
      opt("service", "خدمة", "Service"),
      opt("exhibition", "معرض", "Exhibition"),
    ],
    domains: [
      opt("art", "الفن والتصميم", "Art & design"),
      opt("history", "التاريخ والثقافة", "History & culture"),
      opt("outdoors", "الطبيعة والهواء الطلق", "Nature & outdoors"),
      opt("wellness", "العافية والجمال", "Wellness & beauty"),
      opt("business", "ريادة الأعمال", "Entrepreneurship"),
      opt("food", "الأكل والقهوة", "Food & coffee"),
    ],
    presenters: [
      opt("company", "الشركة نفسها", "The company itself"),
      opt("team-guide", "مرشد من فريقنا", "A guide from our team"),
      opt("partner", "شريك من رياديات", "A Riadiat partner"),
    ],
    schedules: [
      opt("on-request", "حسب الطلب للمجموعات", "On request for groups"),
      opt("fri-4pm", "كل جمعة 4:00 م", "Every Friday 4:00 PM"),
      opt("thu-4pm", "كل خميس 4:00 م", "Every Thursday 4:00 PM"),
    ],
    cancellation: [
      opt("moderate", "متوسطة: قبل 7 أيام", "Moderate: 7 days before"),
      opt("flexible", "مرنة: استرداد كامل قبل 48 ساعة", "Flexible: full refund up to 48h before"),
    ],
    includes: [
      opt("transport", "النقل من الرياض", "Transport from Riyadh"),
      opt("coffee", "القهوة والتمر", "Coffee & dates"),
      opt("dinner", "العشاء", "Dinner"),
      opt("camp", "جلسة البر", "Desert seating"),
    ],
    excludes: [
      opt("drinks", "المشروبات الخاصة", "Personal drinks"),
      opt("clothes", "الملابس الشتوية", "Winter clothing"),
    ],
    linkedTours: [
      opt("diriyah", "جولة الدرعية التاريخية", "Historic Diriyah tour"),
      opt("turaif", "ليالي الطريف", "Turaif nights"),
    ],
    featured: [opt("apply", "أبي أتقدم", "I want to apply")],
  }));

  const program = computed<ProgramStop[]>(() => [
    { id: "1", time: lt("9:00 ص", "9:00 AM"), name: lt("قصر المصمك", "Masmak Fortress"), tag: lt("تاريخية", "Historic") },
    { id: "2", time: lt("11:00 ص", "11:00 AM"), name: lt("سوق الزل", "Souq Al-Zal"), tag: lt("تراثية", "Heritage") },
    { id: "3", time: lt("1:00 م", "1:00 PM"), name: lt("غداء نجدي — طاهية من رياديات", "Najdi lunch — Riadiat chef"), tag: lt("خدمة من المنصة", "Platform service"), platform: true },
    { id: "4", time: lt("4:00 م", "4:00 PM"), name: lt("حي الطريف بالدرعية", "At-Turaif, Diriyah"), tag: lt("تراثية", "Heritage") },
  ]);

  const tourDefaults = computed<TourFormValues>(() => ({
    name: lt("جولة الرياض التاريخية", "Historic Riyadh tour"),
    summary: lt(
      "رحلة يوم كامل من قصر المصمك إلى حي الطريف، مع قصص المكان وغداء نجدي.",
      "A full day from Masmak Fortress to At-Turaif, with local stories and a Najdi lunch."
    ),
    city: lt("الرياض", "Riyadh"),
    duration: lt("يوم واحد", "One day"),
    attendance: lt("حضورية", "In person"),
    language: lt("العربية · الإنجليزية", "Arabic · English"),
    types: ["culture", "heritage"],
    audience: ["corporate", "seniors", "families"],
    dates: [
      { id: "d1", date: lt("12 فبراير 2027", "12 Feb 2027"), seats: 14, price: 400 },
      { id: "d2", date: lt("19 مارس 2027", "19 Mar 2027"), seats: 14, price: 400 },
    ],
    groupPrice: 350,
    childPrice: 200,
    hotel: lt("فندق مختار (مثال)", "Selected hotel (example)"),
    hotelStars: "4",
    nights: 2,
    roomType: lt("مزدوجة", "Double"),
    transport: "van",
    pickup: lt("من نقطة التجمع (بهو الفندق) وطول الرحلة", "From the meeting point (hotel lobby) for the whole trip"),
    meals: ["lunch", "dinner", "coffee"],
    services: ["najdi-dinner", "photo"],
  }));

  const experienceDefaults = computed<ExperienceFormValues>(() => ({
    name: lt("سهرة بر مع عشاء نجدي وحكايات", "Desert evening with Najdi dinner and stories"),
    summary: lt(
      "نطلع للبر قبل المغرب، نسوي القهوة على الحطب، وعشاء نجدي، وحكايات عن سوالف البادية تحت النجوم.",
      "We head out before sunset, brew coffee over firewood, share a Najdi dinner and Bedouin tales under the stars."
    ),
    type: "evening",
    domains: ["outdoors", "food"],
    language: lt("العربية · الإنجليزية", "Arabic · English"),
    city: lt("الرياض", "Riyadh"),
    duration: lt("4 ساعات", "4 hours"),
    location: lt("روضة خريم — نرسل الموقع الدقيق بعد الحجز", "Rawdat Khuraim — exact location sent after booking"),
    presenter: "team-guide",
    hostRole: lt("مرشد مرخّص · راوٍ", "Licensed guide · storyteller"),
    hostName: lt("سلطان المطيري", "Sultan Almutairi"),
    hostBio: lt(
      "من أهل نجد، 12 سنة يرافق رحلات البر، ويحفظ قصص البادية من جده.",
      "A Najd native who has led desert trips for 12 years and learned Bedouin tales from his grandfather."
    ),
    age: lt("+12 سنة", "12+ years"),
    groupSize: lt("6 – 14 شخص", "6 – 14 people"),
    price: 380,
    schedules: ["on-request", "fri-4pm", "thu-4pm"],
    cancellation: "flexible",
    includes: ["transport", "coffee", "dinner", "camp"],
    excludes: ["drinks", "clothes"],
    linkedTours: ["diriyah"],
    featured: [],
  }));

  /** Section anchors for the step tabs (ids match the form sections). */
  const steps = computed(() => ({
    tour: [
      { id: "basics", label: t("company.listing.tour.steps.basics") },
      { id: "program", label: t("company.listing.tour.steps.program") },
      { id: "schedule", label: t("company.listing.tour.steps.schedule") },
      { id: "services", label: t("company.listing.tour.steps.services") },
      { id: "media", label: t("company.listing.steps_media") },
    ],
    experience: [
      { id: "basics", label: t("company.listing.experience.steps.basics") },
      { id: "host", label: t("company.listing.experience.steps.host") },
      { id: "schedule", label: t("company.listing.experience.steps.schedule") },
      { id: "includes", label: t("company.listing.experience.steps.includes") },
      { id: "media", label: t("company.listing.steps_media") },
    ],
  }));

  /** Publish checklist. Photos, policy and license aren't collected yet. */
  const readiness = (kind: ListingKind): ReadinessItem[] => [
    ...steps.value[kind].slice(0, 3).map((s) => ({ key: s.id, label: s.label, done: true })),
    { key: "photos", label: t("company.listing.readiness.photos"), done: false },
    { key: "policy", label: t("company.listing.readiness.policy"), done: false },
    { key: "license", label: t("company.listing.readiness.license"), done: false },
  ];

  return { options, program, tourDefaults, experienceDefaults, steps, readiness };
}

/** Every taxonomy the listing forms render. */
export type ListingOptions = ReturnType<typeof useCompanyListing>["options"]["value"];
