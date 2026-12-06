/**
 * Sample data powering the city experiences listing page
 * (`/cities/[id]/experiences`).
 *
 * Mirrors `useCityDetail` / `useTourDetail`: there is no live endpoint yet, so
 * the localized demo content (picked with `locale.value`, the project
 * convention) is co-located here. The returned shape is API-ready, so swapping
 * in a `useAsyncData` fetch later is a drop-in change. Reusable UI chrome lives
 * in i18n under `experiences.*`; only this city's proper nouns live here.
 */
import {
  mdiViewGridOutline,
  mdiWeatherNight,
  mdiHomeCityOutline,
  mdiImageMultipleOutline,
  mdiHandshakeOutline,
  mdiAccountGroupOutline,
  mdiSchoolOutline,
} from "@mdi/js";

/** A `{ key, label }` filter chip. The first chip (`all`) clears the filter. */
export interface ExpFilter {
  key: string;
  label: string;
}

/** A top-level experience type — a big icon tab in the header row. */
export interface ExpType extends ExpFilter {
  /** MDI path string, rendered through `<AppIcon>`. */
  icon: string;
}

/** The person hosting the experience, shown in the card footer. */
export interface ExpHost {
  name: string;
  /** Role line, e.g. "رائد أعمال · محمصة". */
  role: string;
  avatar: string;
}

/** One card in the experiences grid. */
export interface ExperienceItem {
  id: string;
  /** Filter key — matches an `ExpType.key`. */
  typeKey: string;
  /** Filter key — matches a domain `ExpFilter.key`. */
  domainKey: string;
  /** Pill label, e.g. "زيارة · ريادة الأعمال" (type · domain). */
  pill: string;
  /** Localized city label shown as an outlined pill, e.g. "الرياض". */
  city: string;
  title: string;
  /** Optional floating date badge over the image. */
  date?: { day: string; month: string };
  /** 0–5, one decimal. */
  rating: number;
  host: ExpHost;
  /** Per-person price, numeric so the card can format it. */
  price: number;
  image: string;
}

/** A highlighted card in the dark "featured" strip. */
export interface FeaturedExperience {
  id: string;
  image: string;
  /** Remaining seats — drives the orange scarcity badge. */
  seats: number;
  title: string;
  subtitle: string;
  /** Footer meta line, e.g. "أمسية · الأكل والقهوة · 380 ر.س". */
  meta: string;
}

export interface CityExperiences {
  id: string;
  name: string;
  /** Total matching experiences (for the results count). */
  total: number;
  types: ExpType[];
  domains: ExpFilter[];
  featured: FeaturedExperience[];
  items: ExperienceItem[];
}

export function useCityExperiences(id: string) {
  const { locale } = useI18n();

  const data = computed<CityExperiences>(() => {
    const ar = locale.value === "ar";
    const city = ar ? "الرياض" : "Riyadh";

    const types: ExpType[] = ar
      ? [
          { key: "all", label: "الكل", icon: mdiViewGridOutline },
          { key: "evenings", label: "الأمسيات", icon: mdiWeatherNight },
          { key: "visits", label: "الزيارات", icon: mdiHomeCityOutline },
          { key: "exhibitions", label: "المعارض", icon: mdiImageMultipleOutline },
          { key: "services", label: "الخدمات", icon: mdiHandshakeOutline },
          { key: "meetings", label: "اللقاءات", icon: mdiAccountGroupOutline },
          { key: "courses", label: "الدورات", icon: mdiSchoolOutline },
        ]
      : [
          { key: "all", label: "All", icon: mdiViewGridOutline },
          { key: "evenings", label: "Evenings", icon: mdiWeatherNight },
          { key: "visits", label: "Visits", icon: mdiHomeCityOutline },
          { key: "exhibitions", label: "Exhibitions", icon: mdiImageMultipleOutline },
          { key: "services", label: "Services", icon: mdiHandshakeOutline },
          { key: "meetings", label: "Meetings", icon: mdiAccountGroupOutline },
          { key: "courses", label: "Courses", icon: mdiSchoolOutline },
        ];

    const domains: ExpFilter[] = ar
      ? [
          { key: "all", label: "كل المجالات" },
          { key: "food", label: "الأكل والقهوة" },
          { key: "art", label: "الفن والتصميم" },
          { key: "history", label: "التاريخ والثقافة" },
          { key: "nature", label: "الطبيعة والهواء الطلق" },
          { key: "wellness", label: "العافية والجمال" },
          { key: "business", label: "ريادة الأعمال" },
        ]
      : [
          { key: "all", label: "All domains" },
          { key: "food", label: "Food & coffee" },
          { key: "art", label: "Art & design" },
          { key: "history", label: "History & culture" },
          { key: "nature", label: "Nature & outdoors" },
          { key: "wellness", label: "Wellness & beauty" },
          { key: "business", label: "Entrepreneurship" },
        ];

    const featured: FeaturedExperience[] = ar
      ? [
          {
            id: "najdi-dinner",
            image: "/experiences/riyadh.png",
            seats: 8,
            title: "عشاء نجدي على سطح بيت طيني",
            subtitle: "مع الطاهية نورة السديري · صاحبة مطعم في الدرعية",
            meta: "أمسية · الأكل والقهوة · 380 ر.س",
          },
          {
            id: "deerah-book",
            image: "/tours/riyadh.png",
            seats: 12,
            title: "الديرة كما عاشها جدي",
            subtitle: "مع مؤرخ من أهل الرياض · مؤلف كتاب عن الديرة",
            meta: "لقاء · التاريخ والثقافة · 220 ر.س",
          },
          {
            id: "sadu-weaving",
            image: "/experiences/riyadh.png",
            seats: 6,
            title: "السدو من الخيط للقطعة",
            subtitle: "مع حِرفية حاصلة على جائزة · مشغل في الرياض",
            meta: "دورة · الفن والتصميم · 450 ر.س",
          },
        ]
      : [
          {
            id: "najdi-dinner",
            image: "/experiences/riyadh.png",
            seats: 8,
            title: "A Najdi dinner on a mud-house rooftop",
            subtitle: "With chef Noura Al-Sudairi · owner of a Diriyah restaurant",
            meta: "Evening · Food & coffee · SAR 380",
          },
          {
            id: "deerah-book",
            image: "/tours/riyadh.png",
            seats: 12,
            title: "Ad-Dirah as my grandfather lived it",
            subtitle: "With a Riyadh-born historian · author of a book on the quarter",
            meta: "Meetup · History & culture · SAR 220",
          },
          {
            id: "sadu-weaving",
            image: "/experiences/riyadh.png",
            seats: 6,
            title: "Sadu weaving, from thread to piece",
            subtitle: "With an award-winning artisan · a Riyadh studio",
            meta: "Course · Art & design · SAR 450",
          },
        ];

    const items: ExperienceItem[] = ar
      ? [
          {
            id: "coffee-roastery",
            typeKey: "visits",
            domainKey: "business",
            pill: "زيارة · ريادة الأعمال",
            city,
            title: "زيارة محمصة قهوة سعودية ولقاء مع صاحبها",
            date: { day: "18", month: "يناير" },
            rating: 4.3,
            host: { name: "فهد الدوسري", role: "رائد أعمال · محمصة", avatar: "/guides/guide-4.png" },
            price: 90,
            image: "/experiences/riyadh.png",
          },
          {
            id: "mobile-photography",
            typeKey: "courses",
            domainKey: "art",
            pill: "دورة · الفن والتصميم",
            city,
            title: "تصوير المعالم بالجوال",
            rating: 4.3,
            host: { name: "خالد العنزي", role: "مرشد · مصوّر", avatar: "/guides/guide-1.png" },
            price: 120,
            image: "/tours/riyadh.png",
          },
          {
            id: "turaif-evening",
            typeKey: "evenings",
            domainKey: "history",
            pill: "أمسية · التاريخ والثقافة",
            city,
            title: "أمسية حكايات في حي الطريف",
            date: { day: "22", month: "يناير" },
            rating: 4.8,
            host: { name: "ريم السبيعي", role: "باحثة · تاريخ نجد", avatar: "/guides/guide-2.jpg" },
            price: 150,
            image: "/hero/diriyah.png",
          },
          {
            id: "najdi-table",
            typeKey: "meetings",
            domainKey: "food",
            pill: "لقاء · الأكل والقهوة",
            city,
            title: "مائدة نجدية مع طاهية محلية",
            rating: 4.6,
            host: { name: "نورة السديري", role: "طاهية · بيت الدرعية", avatar: "/guides/guide-2.jpg" },
            price: 220,
            image: "/experiences/riyadh.png",
          },
          {
            id: "wadi-hanifah-walk",
            typeKey: "visits",
            domainKey: "nature",
            pill: "زيارة · الطبيعة والهواء الطلق",
            city,
            title: "مشي الغروب في وادي حنيفة",
            date: { day: "25", month: "يناير" },
            rating: 4.5,
            host: { name: "سارة القحطاني", role: "مرشدة · طبيعة", avatar: "/guides/guide-3.jpg" },
            price: 70,
            image: "/hero/alula.png",
          },
          {
            id: "design-exhibition",
            typeKey: "exhibitions",
            domainKey: "art",
            pill: "معرض · الفن والتصميم",
            city,
            title: "جولة في معرض التصميم السعودي",
            rating: 4.4,
            host: { name: "ليان الحربي", role: "قيّمة فنية", avatar: "/guides/guide-1.png" },
            price: 60,
            image: "/hero/hegra.png",
          },
          {
            id: "wellness-retreat",
            typeKey: "services",
            domainKey: "wellness",
            pill: "خدمة · العافية والجمال",
            city,
            title: "جلسة عافية ويوغا عند الشروق",
            date: { day: "28", month: "يناير" },
            rating: 4.7,
            host: { name: "دانة الزهراني", role: "مدربة عافية", avatar: "/guides/guide-2.jpg" },
            price: 110,
            image: "/hero/abha.png",
          },
          {
            id: "masmak-walk",
            typeKey: "visits",
            domainKey: "history",
            pill: "زيارة · التاريخ والثقافة",
            city,
            title: "جولة المصمك والديرة القديمة",
            rating: 4.6,
            host: { name: "فهد الدوسري", role: "مرشد · تاريخ", avatar: "/guides/guide-4.png" },
            price: 100,
            image: "/tours/riyadh.png",
          },
        ]
      : [
          {
            id: "coffee-roastery",
            typeKey: "visits",
            domainKey: "business",
            pill: "Visit · Entrepreneurship",
            city,
            title: "Visit a Saudi coffee roastery and meet its owner",
            date: { day: "18", month: "Jan" },
            rating: 4.3,
            host: { name: "Fahad Al-Dosari", role: "Founder · roastery", avatar: "/guides/guide-4.png" },
            price: 90,
            image: "/experiences/riyadh.png",
          },
          {
            id: "mobile-photography",
            typeKey: "courses",
            domainKey: "art",
            pill: "Course · Art & design",
            city,
            title: "Shooting landmarks with your phone",
            rating: 4.3,
            host: { name: "Khaled Al-Anzi", role: "Guide · photographer", avatar: "/guides/guide-1.png" },
            price: 120,
            image: "/tours/riyadh.png",
          },
          {
            id: "turaif-evening",
            typeKey: "evenings",
            domainKey: "history",
            pill: "Evening · History & culture",
            city,
            title: "An evening of stories in At-Turaif",
            date: { day: "22", month: "Jan" },
            rating: 4.8,
            host: { name: "Reem Al-Subaie", role: "Researcher · Najd history", avatar: "/guides/guide-2.jpg" },
            price: 150,
            image: "/hero/diriyah.png",
          },
          {
            id: "najdi-table",
            typeKey: "meetings",
            domainKey: "food",
            pill: "Meetup · Food & coffee",
            city,
            title: "A Najdi table with a local cook",
            rating: 4.6,
            host: { name: "Noura Al-Sudairi", role: "Chef · Diriyah home", avatar: "/guides/guide-2.jpg" },
            price: 220,
            image: "/experiences/riyadh.png",
          },
          {
            id: "wadi-hanifah-walk",
            typeKey: "visits",
            domainKey: "nature",
            pill: "Visit · Nature & outdoors",
            city,
            title: "A sunset walk in Wadi Hanifah",
            date: { day: "25", month: "Jan" },
            rating: 4.5,
            host: { name: "Sara Al-Qahtani", role: "Guide · nature", avatar: "/guides/guide-3.jpg" },
            price: 70,
            image: "/hero/alula.png",
          },
          {
            id: "design-exhibition",
            typeKey: "exhibitions",
            domainKey: "art",
            pill: "Exhibition · Art & design",
            city,
            title: "A tour of the Saudi design exhibition",
            rating: 4.4,
            host: { name: "Lyan Al-Harbi", role: "Art curator", avatar: "/guides/guide-1.png" },
            price: 60,
            image: "/hero/hegra.png",
          },
          {
            id: "wellness-retreat",
            typeKey: "services",
            domainKey: "wellness",
            pill: "Service · Wellness & beauty",
            city,
            title: "A sunrise wellness and yoga session",
            date: { day: "28", month: "Jan" },
            rating: 4.7,
            host: { name: "Dana Al-Zahrani", role: "Wellness coach", avatar: "/guides/guide-2.jpg" },
            price: 110,
            image: "/hero/abha.png",
          },
          {
            id: "masmak-walk",
            typeKey: "visits",
            domainKey: "history",
            pill: "Visit · History & culture",
            city,
            title: "A walk through Masmak and old Ad-Dirah",
            rating: 4.6,
            host: { name: "Fahad Al-Dosari", role: "Guide · history", avatar: "/guides/guide-4.png" },
            price: 100,
            image: "/tours/riyadh.png",
          },
        ];

    return { id, name: city, total: 48, types, domains, featured, items };
  });

  return { data };
}
