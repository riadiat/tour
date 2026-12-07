/**
 * Data powering the city-details page (`/cities/[id]`). The route id is the
 * region id used by the "explore cities" section of the home page.
 *
 * Live parts (Riadiat_Tours collection):
 *  - name           ← `GET tours/home` → `city_highlights.regions[]`
 *  - landmarks      ← `GET tours/highlights?region_id=&kind=landmark`
 *  - figures        ← `GET tours/highlights?region_id=&kind=figure`
 *  - tours          ← `GET tours/schedule?search=<city name>`
 *
 * The live parts never fall back to sample content: a failed or empty
 * response renders that section empty (hidden). `found` is false when the id
 * isn't one of the API's regions — the page turns that into a 404.
 *
 * There is no city endpoint for the hero copy, about, map, experiences or
 * guides, so those stay on the localized sample content below (picked with
 * `locale.value`, the project convention). Reusable UI chrome lives in i18n
 * under `cities.*`.
 */
import type { HighlightItem, Paginated, TourCardData } from "~/types";

/** A `{ key, label }` filter chip. The first chip (`all`) clears the filter. */
export interface CityFilter {
  key: string;
  label: string;
}

/** One key/value row in the "about" facts card. */
export interface CityFact {
  label: string;
  value: string;
}

/** A landmark card in the "city landmarks" grid. */
export interface CityLandmark {
  id: string;
  /** Filter key — matches a `CityFilter.key` in `landmarks.filters`. */
  categoryKey: string;
  /** Localized category label shown on the image badge. */
  category: string;
  /** Optional accent badge, e.g. "مسجل" (UNESCO-listed). */
  status?: string;
  title: string;
  description: string;
  /** Footer meta line, e.g. "وسط البلد · الحيرة". */
  meta: string;
  image: string;
}

/** A pin shown on the "on the map" overview and its matching list row. */
export interface CityMapPoint {
  id: string;
  name: string;
  /** Filter key — matches a `CityFilter.key` in `map.filters`. */
  typeKey: string;
  /** Localized type label, e.g. "معلم". */
  type: string;
  /** Position on the decorative map canvas (percentages). */
  x: string;
  y: string;
}

/** A notable-figure card in the "city figures" grid. */
export interface CityFigure {
  id: string;
  /** Filter key — matches a `CityFilter.key` in `figures.filters`. */
  categoryKey: string;
  /** Avatar glyph (initial or number). */
  initial: string;
  name: string;
  /** Localized role line, e.g. "أدباء وشعراء · أديب ومؤرخ". */
  category: string;
  description: string;
  /** "Linked to" places line, e.g. "الدرعية · اليمامة". */
  linkedTo: string;
}

/** An experience card — maps straight onto `PlaceCard` props. */
export interface CityExperience {
  id: string;
  categoryKey: string;
  image: string;
  title: string;
  location: string;
  schedule: string;
  price: string;
}

/** A tour card in the "tours through the city" row. */
export interface CityTour {
  id: string;
  image: string;
  /** Orange availability badge, e.g. "12 مقعد". */
  status: string;
  title: string;
  /** Duration · category line, e.g. "3 أيام · تاريخية وتراثية". */
  subtitle: string;
  date: string;
  /** Per-person price, numeric so the card can format it. */
  price: number;
  /** Tour details route (already locale-prefixed). */
  to?: string;
}

/** A guide card in the "specialist guides" row. */
export interface CityGuide {
  id: string;
  name: string;
  /** Specialty line, e.g. "تاريخ الرياض والعمارة النجدية". */
  specialty: string;
  rating: number;
  image: string;
}

export interface CityDetail {
  id: string;
  name: string;
  region: string;
  hero: {
    tag: string;
    subtitle: string;
    chips: string[];
    image: string;
    /** Price of the paid city guide, in SAR. */
    guidePrice: number;
  };
  about: {
    paragraphs: string[];
    facts: CityFact[];
  };
  landmarks: {
    filters: CityFilter[];
    items: CityLandmark[];
  };
  map: {
    filters: CityFilter[];
    points: CityMapPoint[];
  };
  figures: {
    filters: CityFilter[];
    items: CityFigure[];
  };
  experiences: {
    filters: CityFilter[];
    items: CityExperience[];
  };
  tours: CityTour[];
  guides: CityGuide[];
  /** Checklist shown in the paid-guide CTA banner. */
  guideBenefits: string[];
}

export function useCityDetail(id: string) {
  const { t, locale } = useI18n();
  const localePath = useLocalePath();
  const api = useApi();

  const sample = computed<CityDetail>(() => {
    const ar = locale.value === "ar";

    return {
      id,
      name: ar ? "الرياض" : "Riyadh",
      region: ar ? "منطقة الرياض" : "Riyadh Region",

      hero: {
        tag: ar ? "استكشف المدن · منطقة الرياض" : "Explore cities · Riyadh Region",
        subtitle: ar
          ? "العاصمة: من قصر المصمك وحي الطريف إلى المتاحف والمواسم وجبال طويق."
          : "The capital: from Masmak Palace and At-Turaif to the museums, seasons and the Tuwaiq cliffs.",
        chips: ar
          ? ["12 جولة متاحة", "العاصمة", "حي الطريف — تراث عالمي"]
          : ["12 tours available", "The capital", "At-Turaif — World Heritage"],
        image: "/hero/riyadh.png",
        guidePrice: 29,
      },

      about: {
        paragraphs: ar
          ? [
              "الرياض عاصمة المملكة وأكبر مدنها، وفيها تلتقي البلدة النجدية القديمة بالمدينة الحديثة.",
              "من معالمها قصر المصمك وسط البلد، وحي الطريف في الدرعية المسجّل في قائمة التراث العالمي لليونسكو.",
              "وتجمع الرياض اليوم بين المتاحف والمواسم الترفيهية وطبيعة جبال طويق القريبة منها.",
            ]
          : [
              "Riyadh is the kingdom's capital and largest city, where the old Najdi town meets the modern metropolis.",
              "Its landmarks include Masmak Palace downtown and the At-Turaif district in Diriyah, inscribed on the UNESCO World Heritage list.",
              "Today Riyadh brings together museums, entertainment seasons and the nearby nature of the Tuwaiq mountains.",
            ],
        facts: ar
          ? [
              { label: "تراث عالمي", value: "حي الطريف بالدرعية (اليونسكو)" },
              { label: "المنطقة", value: "منطقة الرياض — وسط المملكة" },
              { label: "أشهر معلم", value: "قصر المصمك" },
              { label: "أفضل وقت للزيارة", value: "من أكتوبر إلى مارس" },
            ]
          : [
              { label: "World Heritage", value: "At-Turaif, Diriyah (UNESCO)" },
              { label: "Region", value: "Riyadh Region — central kingdom" },
              { label: "Top landmark", value: "Masmak Palace" },
              { label: "Best time to visit", value: "October to March" },
            ],
      },

      landmarks: {
        filters: ar
          ? [
              { key: "all", label: "الكل" },
              { key: "historical", label: "تاريخية" },
              { key: "heritage", label: "تراثية" },
              { key: "cultural", label: "ثقافية" },
              { key: "religious", label: "دينية" },
              { key: "entertainment", label: "ترفيهية" },
              { key: "nature", label: "طبيعية" },
            ]
          : [
              { key: "all", label: "All" },
              { key: "historical", label: "Historical" },
              { key: "heritage", label: "Heritage" },
              { key: "cultural", label: "Cultural" },
              { key: "religious", label: "Religious" },
              { key: "entertainment", label: "Leisure" },
              { key: "nature", label: "Nature" },
            ],
        items: ar
          ? [
              {
                id: "masmak",
                categoryKey: "historical",
                category: "تاريخية",
                title: "قصر المصمك",
                description:
                  "قلعة طينية في قلب الرياض القديمة ومن أشهر معالم المدينة، تروي قصة استرداد الرياض.",
                meta: "وسط البلد · الديرة",
                image: "/tours/riyadh.png",
              },
              {
                id: "turaif",
                categoryKey: "heritage",
                category: "تراثية",
                status: "مسجل",
                title: "حي الطريف بالدرعية",
                description:
                  "حيّ طيني في الدرعية مسجّل في قائمة التراث العالمي، عاصمة الدولة السعودية الأولى.",
                meta: "أفضل وقت: المغرب",
                image: "/hero/diriyah.png",
              },
              {
                id: "national-museum",
                categoryKey: "cultural",
                category: "ثقافية",
                title: "المتحف الوطني",
                description:
                  "متحف يحكي تاريخ الجزيرة العربية والمملكة عبر قاعات تفاعلية ومقتنيات نادرة.",
                meta: "مركز الملك عبدالعزيز التاريخي",
                image: "/hero/hegra.png",
              },
              {
                id: "bait-altin",
                categoryKey: "entertainment",
                category: "ترفيهية",
                title: "مقهى بيت الطين",
                description:
                  "قهوة سعودية وتمر في أجواء نجدية أصيلة على بُعد دقائق من المصمك.",
                meta: "اعرض الموقع",
                image: "/experiences/riyadh.png",
              },
              {
                id: "wadi-hanifah",
                categoryKey: "nature",
                category: "طبيعية",
                title: "وادي حنيفة",
                description:
                  "متنزه طبيعي ممتد يشق الرياض، مثالي للمشي وركوب الدراجات عند الغروب.",
                meta: "غرب الرياض",
                image: "/hero/alula.png",
              },
              {
                id: "imam-turki-mosque",
                categoryKey: "religious",
                category: "دينية",
                title: "جامع الإمام تركي بن عبدالله",
                description:
                  "الجامع الكبير وسط الرياض بعمارته النجدية، ملاصق لقصر الحكم التاريخي.",
                meta: "قصر الحكم",
                image: "/hero/abha.png",
              },
            ]
          : [
              {
                id: "masmak",
                categoryKey: "historical",
                category: "Historical",
                title: "Masmak Palace",
                description:
                  "A mud-brick fortress at the heart of old Riyadh and one of the city's most famous landmarks.",
                meta: "Downtown · Ad-Dirah",
                image: "/tours/riyadh.png",
              },
              {
                id: "turaif",
                categoryKey: "heritage",
                category: "Heritage",
                status: "Listed",
                title: "At-Turaif, Diriyah",
                description:
                  "A UNESCO-listed mud-brick district in Diriyah, capital of the first Saudi state.",
                meta: "Best time: sunset",
                image: "/hero/diriyah.png",
              },
              {
                id: "national-museum",
                categoryKey: "cultural",
                category: "Cultural",
                title: "National Museum",
                description:
                  "Tells the story of the Arabian Peninsula and the kingdom through interactive halls and rare artefacts.",
                meta: "King Abdulaziz Historical Center",
                image: "/hero/hegra.png",
              },
              {
                id: "bait-altin",
                categoryKey: "entertainment",
                category: "Leisure",
                title: "Bait Al-Tin café",
                description:
                  "Saudi coffee and dates in an authentic Najdi setting, minutes from Masmak.",
                meta: "View location",
                image: "/experiences/riyadh.png",
              },
              {
                id: "wadi-hanifah",
                categoryKey: "nature",
                category: "Nature",
                title: "Wadi Hanifah",
                description:
                  "A long natural park cutting through Riyadh — perfect for walking and cycling at sunset.",
                meta: "West Riyadh",
                image: "/hero/alula.png",
              },
              {
                id: "imam-turki-mosque",
                categoryKey: "religious",
                category: "Religious",
                title: "Imam Turki bin Abdullah Mosque",
                description:
                  "The grand mosque in central Riyadh with Najdi architecture, beside the historic Qasr Al-Hukm.",
                meta: "Qasr Al-Hukm",
                image: "/hero/abha.png",
              },
            ],
      },

      map: {
        filters: ar
          ? [
              { key: "landmarks", label: "المعالم" },
              { key: "tours", label: "الجولات" },
              { key: "food", label: "الأكل" },
              { key: "stay", label: "الإقامة" },
            ]
          : [
              { key: "landmarks", label: "Landmarks" },
              { key: "tours", label: "Tours" },
              { key: "food", label: "Food" },
              { key: "stay", label: "Stays" },
            ],
        points: ar
          ? [
              { id: "masmak", name: "قصر المصمك", typeKey: "landmarks", type: "معلم", x: "58%", y: "26%" },
              { id: "turaif", name: "حي الطريف", typeKey: "landmarks", type: "معلم", x: "60%", y: "52%" },
              { id: "history-tour", name: "جولة الرياض التاريخية", typeKey: "tours", type: "جولة", x: "74%", y: "62%" },
              { id: "cafe", name: "مقهى", typeKey: "food", type: "أكل وقهوة", x: "50%", y: "60%" },
              { id: "hotel", name: "فندق", typeKey: "stay", type: "إقامة", x: "80%", y: "28%" },
            ]
          : [
              { id: "masmak", name: "Masmak Palace", typeKey: "landmarks", type: "Landmark", x: "58%", y: "26%" },
              { id: "turaif", name: "At-Turaif", typeKey: "landmarks", type: "Landmark", x: "60%", y: "52%" },
              { id: "history-tour", name: "Historic Riyadh tour", typeKey: "tours", type: "Tour", x: "74%", y: "62%" },
              { id: "cafe", name: "Café", typeKey: "food", type: "Food & coffee", x: "50%", y: "60%" },
              { id: "hotel", name: "Hotel", typeKey: "stay", type: "Stay", x: "80%", y: "28%" },
            ],
      },

      figures: {
        filters: ar
          ? [
              { key: "all", label: "الكل" },
              { key: "scholars", label: "علماء وقضاة" },
              { key: "writers", label: "أدباء وشعراء" },
              { key: "historians", label: "مؤرخون" },
              { key: "culture", label: "مثقفون وفنانون" },
              { key: "pioneers", label: "رواد ورائدات" },
            ]
          : [
              { key: "all", label: "All" },
              { key: "scholars", label: "Scholars & judges" },
              { key: "writers", label: "Writers & poets" },
              { key: "historians", label: "Historians" },
              { key: "culture", label: "Thinkers & artists" },
              { key: "pioneers", label: "Pioneers" },
            ],
        items: ar
          ? [
              {
                id: "hamad-aljasir",
                categoryKey: "historians",
                initial: "ح",
                name: "حمد الجاسر",
                category: "مؤرخون · علّامة الجزيرة",
                description:
                  "أسس «اليمامة» عام 1372هـ، أول مطبوعة صحفية في المنطقة الوسطى، وأنشأ «مطابع الرياض».",
                linkedTo: "وسط الرياض",
              },
              {
                id: "ibn-khamis",
                categoryKey: "writers",
                initial: "ع",
                name: "عبدالله بن خميس",
                category: "أدباء وشعراء · أديب ومؤرخ",
                description:
                  "وُلد في الملقا التابعة للدرعية، وألّف «معجم اليمامة» و«الدرعية العاصمة الأولى».",
                linkedTo: "الدرعية · اليمامة",
              },
              {
                id: "al-anqari",
                categoryKey: "scholars",
                initial: "م",
                name: "محمد العنقري",
                category: "علماء وقضاة · قاضٍ وفقيه",
                description:
                  "من علماء نجد البارزين، تولى القضاء وله مؤلفات ورسائل في الفقه والتعليم.",
                linkedTo: "الرياض",
              },
            ]
          : [
              {
                id: "hamad-aljasir",
                categoryKey: "historians",
                initial: "H",
                name: "Hamad Al-Jasir",
                category: "Historians · scholar of Arabia",
                description:
                  "Founded Al-Yamamah in 1952, the first press in the central region, and established Riyadh's printing houses.",
                linkedTo: "Central Riyadh",
              },
              {
                id: "ibn-khamis",
                categoryKey: "writers",
                initial: "A",
                name: "Abdullah bin Khamis",
                category: "Writers & poets · author and historian",
                description:
                  "Born in Al-Malqa near Diriyah, he authored the Dictionary of Al-Yamamah and works on the first capital.",
                linkedTo: "Diriyah · Al-Yamamah",
              },
              {
                id: "al-anqari",
                categoryKey: "scholars",
                initial: "M",
                name: "Muhammad Al-Anqari",
                category: "Scholars & judges · jurist",
                description:
                  "A prominent Najdi scholar who served as a judge and wrote on jurisprudence and education.",
                linkedTo: "Riyadh",
              },
            ],
      },

      experiences: {
        filters: ar
          ? [
              { key: "all", label: "الكل" },
              { key: "tours", label: "الجولات" },
              { key: "events", label: "الفعاليات" },
              { key: "food", label: "الأكل" },
              { key: "visits", label: "الزيارات" },
              { key: "activities", label: "الأنشطة" },
            ]
          : [
              { key: "all", label: "All" },
              { key: "tours", label: "Tours" },
              { key: "events", label: "Events" },
              { key: "food", label: "Food" },
              { key: "visits", label: "Visits" },
              { key: "activities", label: "Activities" },
            ],
        items: ar
          ? [
              {
                id: "turaif-nights",
                categoryKey: "tours",
                image: "/hero/diriyah.png",
                title: "ليالي الطريف بالدرعية",
                location: "الدرعية · الرياض",
                schedule: "يومياً · مساءً",
                price: "150",
              },
              {
                id: "masmak-walk",
                categoryKey: "visits",
                image: "/tours/riyadh.png",
                title: "جولة المصمك والديرة",
                location: "وسط الرياض",
                schedule: "كل خميس",
                price: "120",
              },
              {
                id: "najdi-table",
                categoryKey: "food",
                image: "/experiences/riyadh.png",
                title: "مائدة نجدية مع طاهية محلية",
                location: "حي السفارات",
                schedule: "عطلة نهاية الأسبوع",
                price: "220",
              },
            ]
          : [
              {
                id: "turaif-nights",
                categoryKey: "tours",
                image: "/hero/diriyah.png",
                title: "At-Turaif nights in Diriyah",
                location: "Diriyah · Riyadh",
                schedule: "Daily · evenings",
                price: "150",
              },
              {
                id: "masmak-walk",
                categoryKey: "visits",
                image: "/tours/riyadh.png",
                title: "Masmak & Ad-Dirah walk",
                location: "Central Riyadh",
                schedule: "Every Thursday",
                price: "120",
              },
              {
                id: "najdi-table",
                categoryKey: "food",
                image: "/experiences/riyadh.png",
                title: "A Najdi table with a local cook",
                location: "Diplomatic Quarter",
                schedule: "Weekends",
                price: "220",
              },
            ],
      },

      tours: ar
        ? [
            {
              id: "edge-of-world",
              image: "/hero/alula.png",
              status: "متاح",
              title: "غروب حافة العالم",
              subtitle: "نصف يوم · طبيعة",
              date: "كل خميس",
              price: 120,
            },
            {
              id: "riyadh-diriyah-3d",
              image: "/hero/diriyah.png",
              status: "12 مقعد",
              title: "الرياض والدرعية في 3 أيام",
              subtitle: "3 أيام · تاريخية وتراثية",
              date: "5 مارس 2027",
              price: 1200,
            },
            {
              id: "historic-riyadh",
              image: "/tours/riyadh.png",
              status: "8 مقاعد متبقية",
              title: "جولة الرياض التاريخية",
              subtitle: "يوم واحد · تاريخية وتراثية",
              date: "14 يناير 2027",
              price: 350,
            },
          ]
        : [
            {
              id: "edge-of-world",
              image: "/hero/alula.png",
              status: "Available",
              title: "Edge of the World sunset",
              subtitle: "Half day · nature",
              date: "Every Thursday",
              price: 120,
            },
            {
              id: "riyadh-diriyah-3d",
              image: "/hero/diriyah.png",
              status: "12 seats",
              title: "Riyadh & Diriyah in 3 days",
              subtitle: "3 days · history & heritage",
              date: "5 March 2027",
              price: 1200,
            },
            {
              id: "historic-riyadh",
              image: "/tours/riyadh.png",
              status: "8 seats left",
              title: "Historic Riyadh tour",
              subtitle: "One day · history & heritage",
              date: "14 January 2027",
              price: 350,
            },
          ],

      guides: ar
        ? [
            {
              id: "reem",
              name: "ريم السبيعي",
              specialty: "تاريخ الرياض والعمارة النجدية",
              rating: 4.9,
              image: "/guides/guide-1.png",
            },
            {
              id: "fahad",
              name: "فهد الدوسري",
              specialty: "جولات الدرعية وطويق",
              rating: 4.8,
              image: "/guides/guide-4.png",
            },
            {
              id: "alanoud",
              name: "العنود محمد",
              specialty: "قصص الديرة والأسواق",
              rating: 4.7,
              image: "/guides/guide-2.jpg",
            },
          ]
        : [
            {
              id: "reem",
              name: "Reem Al-Subaie",
              specialty: "Riyadh history & Najdi architecture",
              rating: 4.9,
              image: "/guides/guide-1.png",
            },
            {
              id: "fahad",
              name: "Fahad Al-Dosari",
              specialty: "Diriyah & Tuwaiq tours",
              rating: 4.8,
              image: "/guides/guide-4.png",
            },
            {
              id: "alanoud",
              name: "Al-Anoud Mohammed",
              specialty: "Stories of Ad-Dirah & the souqs",
              rating: 4.7,
              image: "/guides/guide-2.jpg",
            },
          ],

      guideBenefits: ar
        ? [
            "خطة يوم ويومين خطوة بخطوة",
            "المعالم وأوقات الزيارة والمسافات",
            "أماكن الأكل والقهوة والإقامة",
            "قصص أعلام الرياض والأماكن المرتبطة بهم",
          ]
        : [
            "A step-by-step one and two-day plan",
            "Landmarks, visiting times and distances",
            "Places to eat, drink coffee and stay",
            "Stories of Riyadh's figures and their places",
          ],
    };
  });

  // --- Live data ------------------------------------------------------------
  // Region name comes from the shared home payload (deduped by its key).
  const homeReq = useToursHome();
  const home = homeReq.data;
  const regionName = computed(
    () => home.value?.city_highlights?.regions?.find((r) => String(r.id) === id)?.name
  );

  const highlights = (kind: "landmark" | "figure") =>
    api<Paginated<HighlightItem>>("tours/highlights", {
      params: { region_id: id, kind, paginate: 50 },
    })
      .then((r) => r.data ?? [])
      .catch(() => [] as HighlightItem[]);

  const liveReq = useAsyncData(
    `city-${id}-${locale.value}`,
    async () => {
      const [landmarks, figures] = await Promise.all([
        highlights("landmark"),
        highlights("figure"),
      ]);
      return { landmarks, figures };
    },
    { watch: [locale] }
  );
  const live = liveReq.data;

  // Tours need the city name for the search, so they wait for the home payload.
  const toursReq = useAsyncData(
    `city-${id}-tours-${locale.value}`,
    async () => {
      await homeReq;
      if (!regionName.value) return null;
      try {
        return await api<Paginated<TourCardData>>("tours/schedule", {
          params: { search: regionName.value, sort: "soonest", per_page: 6 },
        });
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );
  const liveTours = toursReq.data;

  function formatDate(value?: string | null) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  }

  /** "All" chip + one chip per category present in the items, in API order. */
  function chipsFor(items: HighlightItem[]): CityFilter[] {
    const seen = new Map<string, string>();
    for (const i of items) {
      if (i.category && !seen.has(i.category.value)) seen.set(i.category.value, i.category.label);
    }
    return [
      { key: "all", label: t("home.landmarks.types.all") },
      ...[...seen].map(([key, label]) => ({ key, label })),
    ];
  }

  const city = computed<CityDetail>(() => {
    const base = sample.value;
    const name = regionName.value ?? "";
    const landmarks = live.value?.landmarks ?? [];
    const figures = live.value?.figures ?? [];
    const tours = liveTours.value;

    return {
      ...base,
      name,
      region: name,
      hero: {
        ...base.hero,
        // First chip = live tour count (or dropped); the rest are sample copy.
        chips: [
          ...(tours?.meta?.total ? [t("cities.tours_available", { count: tours.meta.total }, tours.meta.total)] : []),
          ...base.hero.chips.slice(1),
        ],
      },
      landmarks: landmarks.length
        ? {
            filters: chipsFor(landmarks),
            items: landmarks.map((h) => ({
              id: String(h.id),
              categoryKey: h.category?.value ?? "",
              category: h.category?.label ?? "",
              title: h.title,
              description: h.description ?? "",
              meta: h.guide?.name ?? name,
              image: h.image,
            })),
          }
        : { filters: [], items: [] },
      figures: figures.length
        ? {
            filters: chipsFor(figures),
            items: figures.map((h) => ({
              id: String(h.id),
              categoryKey: h.category?.value ?? "",
              initial: h.title.trim().charAt(0),
              name: h.title,
              category: h.category?.label ?? "",
              description: h.description ?? "",
              linkedTo: name,
            })),
          }
        : { filters: [], items: [] },
      tours: (tours?.data ?? []).map((tour) => ({
        id: String(tour.id),
        image: tour.image,
        status:
          tour.seats_remaining != null
            ? t("tours.detail.seats_value", { count: tour.seats_remaining }, tour.seats_remaining)
            : t("tours.detail.seats_unlimited"),
        title: tour.title,
        subtitle: [
          tour.duration,
          typeof tour.category === "string" ? tour.category : tour.category?.label,
        ]
          .filter(Boolean)
          .join(" · "),
        date: formatDate(tour.date_from),
        price: Number(tour.price ?? 0),
        to: localePath(`/tours/${tour.id}`),
        })),
    };
  });

  /** The home payload (with the regions list) and the highlights have loaded. */
  const ready = Promise.all([homeReq, liveReq, toursReq]).then(() => undefined);
  const found = computed(() => !!regionName.value);

  return { city, ready, found };
}
