/**
 * Sample data powering the tour-guide profile page (`/guides/[id]`).
 *
 * Mirrors `useTourDetail`: there is no live guide-profile endpoint yet, so the
 * localized sample content is co-located here (locale picked with
 * `locale.value`, the project convention). The returned shape is API-ready, so
 * swapping in a `useAsyncData` fetch later is a drop-in change. Reusable UI
 * labels live in i18n under `guides.detail.*`; only this guide's prose lives
 * here.
 */

export interface GuideBookingOption {
  id: string;
  /** What the option covers, e.g. "نصف يوم (4 ساعات)". */
  label: string;
  /** Display price, e.g. "450 ر.س" or "حسب الطلب" (null numeric → custom). */
  priceLabel: string;
}

export interface GuideProfileTour {
  id: string;
  title: string;
  /** Date · price line, e.g. "فبراير · 2,650 ر.س". */
  meta: string;
  image: string;
}

export interface GuideProfileReview {
  name: string;
  date: string;
  text: string;
  rating: number;
}

export interface GuideProfile {
  id: string;
  name: string;
  /** First name, used in "عن ريم" / "جولات ريم" headings. */
  firstName: string;
  /** Subtitle line, e.g. "مرشدة سياحية معتمدة · الرياض والعلا · العربية والإنجليزية". */
  headline: string;
  avatar: string;
  /** Full badge string, e.g. "8 سنوات خبرة" (pluralization is locale prose). */
  experience: string;
  rating: number;
  reviewsCount: number;
  /** License number only; the "ترخيص رقم …" chrome is i18n. */
  license: string;
  /** License state, e.g. "ساري". */
  licenseStatus: string;
  about: string;
  specialties: string[];
  /** Booking card heading, e.g. "إرشاد خاص". */
  bookingTitle: string;
  options: GuideBookingOption[];
  /** Availability hint next to the date picker, e.g. "متاحة 9 أيام في ديسمبر". */
  availability: string;
  /** Fine print under the booking button. */
  priceNote: string;
  tours: GuideProfileTour[];
  reviews: GuideProfileReview[];
}

export function useGuideProfile(id: string) {
  const { locale } = useI18n();

  const guide = computed<GuideProfile>(() => {
    const ar = locale.value === "ar";

    return {
      id,
      name: ar ? "ريم السبيعي" : "Reem Al-Subaie",
      firstName: ar ? "ريم" : "Reem",
      headline: ar
        ? "مرشدة سياحية معتمدة · الرياض والعلا · العربية والإنجليزية"
        : "Certified tour guide · Riyadh & AlUla · Arabic & English",
      avatar: "/guides/guide-3.jpg",

      experience: ar ? "8 سنوات خبرة" : "8 years of experience",
      rating: 4.9,
      reviewsCount: 86,
      license: "1045XX",
      licenseStatus: ar ? "ساري" : "Valid",

      about: ar
        ? "مرشدة سياحية من الرياض، أحب أحكي قصص نجد القديمة والعمارة الطينية. أرافق العائلات والوفود، وعندي خبرة مع كبار السن والأطفال."
        : "A tour guide from Riyadh — I love telling the stories of old Najd and its mud-brick architecture. I accompany families and delegations, and have experience with the elderly and children.",

      specialties: ar
        ? ["الشركات والوفود", "ريادة الأعمال", "ثقافية وفنية", "تاريخية وتراثية"]
        : ["Companies & delegations", "Entrepreneurship", "Cultural & artistic", "Historical & heritage"],

      bookingTitle: ar ? "إرشاد خاص" : "Private guiding",
      options: [
        {
          id: "half-day",
          label: ar ? "نصف يوم (4 ساعات)" : "Half day (4 hours)",
          priceLabel: ar ? "450 ر.س" : "SAR 450",
        },
        {
          id: "full-day",
          label: ar ? "يوم كامل (8 ساعات)" : "Full day (8 hours)",
          priceLabel: ar ? "800 ر.س" : "SAR 800",
        },
        {
          id: "multi-day",
          label: ar ? "مرافقة رحلة متعددة الأيام" : "Multi-day trip escort",
          priceLabel: ar ? "حسب الطلب" : "On request",
        },
      ],
      availability: ar ? "متاحة 9 أيام في ديسمبر" : "Available 9 days in December",
      priceNote: ar
        ? "السعر للمجموعة حتى 10 أشخاص. التذاكر والمواصلات غير مشمولة."
        : "Price is per group of up to 10 people. Tickets and transport are not included.",

      tours: ar
        ? [
            { id: "alula-3", title: "العلا في 3 أيام", meta: "فبراير · 2,650 ر.س", image: "/hero/alula.png" },
            { id: "diriyah-evening", title: "مساء في الدرعية", meta: "كل خميس · 150 ر.س", image: "/hero/diriyah.png" },
            { id: "riyadh-historic", title: "جولة الرياض التاريخية", meta: "12 ديسمبر · 400 ر.س", image: "/hero/riyadh.png" },
          ]
        : [
            { id: "alula-3", title: "AlUla in 3 days", meta: "February · SAR 2,650", image: "/hero/alula.png" },
            { id: "diriyah-evening", title: "An evening in Diriyah", meta: "Every Thursday · SAR 150", image: "/hero/diriyah.png" },
            { id: "riyadh-historic", title: "Historic Riyadh tour", meta: "12 December · SAR 400", image: "/hero/riyadh.png" },
          ],

      reviews: ar
        ? [
            {
              name: "نورة القحطاني",
              date: "فبراير 2026",
              text: "تعرف قصة كل زاوية في الطريف، وصبورة جداً مع الأطفال.",
              rating: 5,
            },
            {
              name: "وفد شركة نماء",
              date: "يناير 2026",
              text: "تنظيم ممتاز وإنجليزي واضح، الوفد كان مبسوط.",
              rating: 5,
            },
          ]
        : [
            {
              name: "Noura Al-Qahtani",
              date: "February 2026",
              text: "She knows the story of every corner in At-Turaif, and is very patient with children.",
              rating: 5,
            },
            {
              name: "Namaa Company delegation",
              date: "January 2026",
              text: "Excellent organisation and clear English — the delegation was delighted.",
              rating: 5,
            },
          ],
    };
  });

  return { guide };
}
