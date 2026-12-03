/**
 * Sample data powering the tour-details page (`/tours/[id]`).
 *
 * There is no live details endpoint yet, so — mirroring `useToursCatalog` and
 * the `Home*` sections — this ships localized sample content co-located in the
 * composable (locale picked with `locale.value`, the project convention; see
 * `HomeGuides`). The returned shape is API-ready, so swapping in a
 * `useAsyncData` fetch later is a drop-in change. Reusable UI labels live in
 * i18n under `tours.detail.*`; only the demo tour's prose lives here.
 */

export interface TourDateOption {
  id: string;
  /** Display range, e.g. "12 – 14 فبراير 2027". */
  label: string;
  /** Seats line, e.g. "6 مقاعد متبقية". */
  seats: string;
  /** Few seats left → render the scarcity accent. */
  scarce: boolean;
}

export interface TourFact {
  key: "destination" | "seats" | "duration" | "startDate";
  value: string;
}

export interface TourGuide {
  name: string;
  meta: string;
  rating: number;
  reviews: number;
  license: string;
  image: string;
}

export interface TourStop {
  title: string;
  /** Short chips, e.g. "اليوم الأول". */
  tags: string[];
  desc: string;
  image: string;
}

export interface TourReview {
  name: string;
  date: string;
  text: string;
  rating: number;
}

export interface TourFaq {
  q: string;
  a: string;
}

export interface TourDetail {
  id: string;
  title: string;
  subtitle: string;
  /** gallery[0] is the hero (large) image; the rest are the thumbnail grid. */
  gallery: string[];
  totalPhotos: number;
  /** Per-person price, numeric so the booking card can compute totals. */
  price: number;
  facts: TourFact[];
  about: string;
  highlights: string[];
  dates: TourDateOption[];
  guide: TourGuide;
  stay: string[];
  transport: string[];
  meals: string[];
  includes: string[];
  excludes: string[];
  meeting: string[];
  cancellation: string[];
  stops: TourStop[];
  reviews: { average: number; count: number; items: TourReview[] };
  faqs: TourFaq[];
}

export function useTourDetail(id: string) {
  const { locale } = useI18n();

  const tour = computed<TourDetail>(() => {
    const ar = locale.value === "ar";

    return {
      id,
      title: ar ? "جولة تراث الرياض ونجد" : "Riyadh & Najd Heritage Tour",
      subtitle: ar
        ? "من الدرعية التاريخية إلى محمية سجا وأم الرمث"
        : "From historic Diriyah to the Saja & Umm Al-Rimth reserve",

      gallery: [
        "/hero/riyadh.png",
        "/hero/diriyah.png",
        "/hero/hegra.png",
        "/hero/abha.png",
        "/hero/alula.png",
      ],
      totalPhotos: 12,

      price: 400,

      facts: [
        { key: "destination", value: ar ? "منطقة الرياض" : "Riyadh Region" },
        { key: "seats", value: ar ? "6 مقاعد متبقية" : "6 seats left" },
        { key: "duration", value: ar ? "3 أيام / 2 ليلة" : "3 days / 2 nights" },
        { key: "startDate", value: ar ? "12 فبراير 2027" : "12 February 2027" },
      ],

      about: ar
        ? "رحلة 3 أيام في منطقة الرياض تبدأ من حي الطريف التاريخي في الدرعية، وتمرّ بالمجمعة والدوادمي وقصورها الطينية، وتُختم في محمية سجا وأم الرمث بين الكثبان والحياة الفطرية. البرنامج يجمع التراث مع لقاءات رائدات أعمال من المنطقة."
        : "A 3-day journey across the Riyadh region beginning in the historic At-Turaif district of Diriyah, passing through Al-Majma'ah and Al-Duwadimi with their mud-brick palaces, and ending at the Saja & Umm Al-Rimth reserve among the dunes and wildlife. The programme blends heritage with meetings with women entrepreneurs from the region.",

      highlights: ar
        ? [
            "تجربة فريدة في أحد مواقع التراث العالمي",
            "مرشدون سياحيون معتمدون وذوو خبرة",
            "إقامة مريحة في فنادق مختارة",
            "مجموعات صغيرة (حتى 14 مسافر)",
          ]
        : [
            "A unique experience at a World Heritage site",
            "Certified, experienced tour guides",
            "Comfortable stays in hand-picked hotels",
            "Small groups (up to 14 travellers)",
          ],

      dates: [
        {
          id: "feb-2027",
          label: ar ? "12 – 14 فبراير 2027" : "12 – 14 Feb 2027",
          seats: ar ? "6 مقاعد متبقية" : "6 seats left",
          scarce: true,
        },
        {
          id: "mar-2027",
          label: ar ? "19 – 21 مارس 2027" : "19 – 21 Mar 2027",
          seats: ar ? "14 مقعد متاح" : "14 seats available",
          scarce: false,
        },
      ],

      guide: {
        name: ar ? "سارة العتيبي" : "Sara Al-Otaibi",
        meta: ar
          ? "مرشدة معتمدة · العربية والإنجليزية"
          : "Certified guide · Arabic & English",
        rating: 4.9,
        reviews: 86,
        license: "1045XX",
        image: "/guides/guide-3.jpg",
      },

      stay: ar
        ? ["فندق 4 نجوم — ليلتين", "غرفة مزدوجة (الفردية برسوم إضافية)"]
        : ["4-star hotel — 2 nights", "Double room (single at extra cost)"],
      transport: ar
        ? ["نقل مكيّف طوال الرحلة", "من نقطة التجمع وإليها"]
        : ["Air-conditioned transport throughout", "To and from the meeting point"],
      meals: ar
        ? ["غداء يومياً، وقهوة وتمر", "عشاء نجدي من طاهية من رياديات"]
        : ["Daily lunch, coffee & dates", "A Najdi dinner by a Riyadiat cook"],

      includes: ar
        ? [
            "المواصلات خلال الرحلة",
            "إقامة ليلتين في فندق 4 نجوم",
            "تذاكر الدخول للمواقع",
            "مرشد معتمد طوال الرحلة",
            "وجبة غداء يومياً",
          ]
        : [
            "Transport during the trip",
            "Two nights in a 4-star hotel",
            "Site entry tickets",
            "A certified guide throughout",
            "A daily lunch",
          ],
      excludes: ar
        ? ["تذاكر الطيران للرياض", "الوجبات غير المذكورة", "المصاريف الشخصية"]
        : ["Flights to Riyadh", "Meals not listed", "Personal expenses"],

      meeting: ar
        ? [
            "بهو فندق الريتز كارلتون — الرياض",
            "اليوم الأول: التجمع 8:00 صباحاً",
            "العودة: اليوم الثالث 6:00 مساءً",
            "نرسل الموقع على الخريطة في التطبيق",
          ]
        : [
            "Ritz-Carlton hotel lobby — Riyadh",
            "Day one: meet at 8:00 AM",
            "Return: day three, 6:00 PM",
            "We share the map location in the app",
          ],
      cancellation: ar
        ? [
            "إلغاء مجاني قبل 7 أيام من الرحلة",
            "استرداد 50% قبل 3–6 أيام",
            "لا يوجد استرداد خلال 48 ساعة",
            "تغيير الموعد مجاناً مرة واحدة",
          ]
        : [
            "Free cancellation up to 7 days before",
            "50% refund 3–6 days before",
            "No refund within 48 hours",
            "One free date change",
          ],

      stops: ar
        ? [
            {
              title: "حي الطريف التاريخي بالدرعية",
              tags: ["اليوم الأول", "زيارة ميدانية", "ساعتان"],
              desc: "جولة في عاصمة الدولة السعودية الأولى بين قصورها الطينية وأسواقها، مع سرد لقصة تأسيسها.",
              image: "/hero/diriyah.png",
            },
            {
              title: "مدينة المجمعة ودخائلها",
              tags: ["اليوم الأول", "جولة مشي", "ساعة ونصف"],
              desc: "تجوّل في البلدة القديمة ومزارع النخيل، وتعرّف على الحِرف المحلية وقهوة أهل نجد.",
              image: "/hero/abha.png",
            },
            {
              title: "الدوادمي وقصورها الطينية",
              tags: ["اليوم الثاني", "مواقع تراثية", "٣ ساعات"],
              desc: "زيارة القصور الطينية والنقوش الصخرية القريبة، مع وقفة غداء في أجواء ريفية.",
              image: "/hero/hegra.png",
            },
            {
              title: "محمية سجا وأم الرمث",
              tags: ["اليوم الثالث", "حياة فطرية", "كثبان رملية"],
              desc: "ختام الرحلة بين الكثبان والحياة الفطرية، مع جلسة شاي عند الغروب قبل العودة.",
              image: "/hero/alula.png",
            },
          ]
        : [
            {
              title: "At-Turaif district, Diriyah",
              tags: ["Day one", "Guided visit", "2 hours"],
              desc: "A walk through the first Saudi state's capital, its mud-brick palaces and markets, with the story of its founding.",
              image: "/hero/diriyah.png",
            },
            {
              title: "Al-Majma'ah old town",
              tags: ["Day one", "Walking tour", "1.5 hours"],
              desc: "Stroll the old town and palm farms, and discover local crafts and Najdi coffee.",
              image: "/hero/abha.png",
            },
            {
              title: "Al-Duwadimi mud palaces",
              tags: ["Day two", "Heritage sites", "3 hours"],
              desc: "Visit the mud-brick palaces and nearby rock carvings, with a lunch stop in a rural setting.",
              image: "/hero/hegra.png",
            },
            {
              title: "Saja & Umm Al-Rimth reserve",
              tags: ["Day three", "Wildlife", "Sand dunes"],
              desc: "End the trip among the dunes and wildlife, with sunset tea before heading back.",
              image: "/hero/alula.png",
            },
          ],

      reviews: {
        average: 4.8,
        count: 124,
        items: ar
          ? [
              {
                name: "نورة القحطاني",
                date: "فبراير 2026",
                text: "التنظيم ممتاز والمرشدة كانت تعرف قصة كل مكان. أكثر شي عجبني زيارة الطريف وقت الغروب.",
                rating: 5,
              },
              {
                name: "عبدالله الشمري",
                date: "ديسمبر 2025",
                text: "تجربة مريحة ومجموعة صغيرة، والتعارف مع رواد الأعمال أضاف لي كثير. أنصح فيها.",
                rating: 5,
              },
            ]
          : [
              {
                name: "Noura Al-Qahtani",
                date: "February 2026",
                text: "Great organisation and the guide knew the story of every place. My favourite was At-Turaif at sunset.",
                rating: 5,
              },
              {
                name: "Abdullah Al-Shammari",
                date: "December 2025",
                text: "A comfortable experience with a small group, and meeting the entrepreneurs added a lot. Recommended.",
                rating: 5,
              },
            ],
      },

      faqs: ar
        ? [
            {
              q: "هل الجولة مناسبة للعائلات والأطفال؟",
              a: "نعم، الجولة مناسبة للعائلات، ويسعدنا ترتيب احتياجات الأطفال عند الحجز.",
            },
            {
              q: "وش مستوى المشي في الجولة؟",
              a: "مستوى خفيف إلى متوسط مع فترات راحة، وننصح بحذاء مريح وماء.",
            },
            {
              q: "هل أقدر أحجز بدون إقامة؟",
              a: "نعم، يتوفر خيار بدون إقامة بسعر مختلف — تواصل مع المرشد لترتيبه.",
            },
            {
              q: "هل فيه خصم للمجموعات أو الشركات؟",
              a: "نعم، نقدم أسعاراً خاصة للمجموعات والشركات عبر زر «طلب عرض».",
            },
          ]
        : [
            {
              q: "Is the tour suitable for families and children?",
              a: "Yes, the tour is family-friendly and we're happy to arrange children's needs at booking.",
            },
            {
              q: "What's the walking level on the tour?",
              a: "Light to moderate with rest stops — comfortable shoes and water are recommended.",
            },
            {
              q: "Can I book without accommodation?",
              a: "Yes, a no-stay option is available at a different price — contact the guide to arrange it.",
            },
            {
              q: "Is there a discount for groups or companies?",
              a: "Yes, we offer special rates for groups and companies via the “Request a quote” button.",
            },
          ],
    };
  });

  return { tour };
}
