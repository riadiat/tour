/**
 * Sample data powering the city-guide sales page (`/cities/[id]/guide`) and its
 * post-purchase page (`/cities/[id]/guide/success`).
 *
 * Mirrors `useCityDetail` / `useCityExperiences`: there is no live guide
 * endpoint yet, so the localized demo content (picked with `locale.value`, the
 * project convention) is co-located here. The returned shape is API-ready, so
 * swapping in a `useAsyncData` fetch later is a drop-in change. Reusable UI
 * chrome (section titles, button labels, the checklist) lives in i18n under
 * `cities.guide.*`; only this city's proper nouns and prose live here.
 */

/** One row in the "what's inside the guide" numbered list. */
export interface CityGuideContent {
  title: string;
  /** One-line summary shown under the title. */
  desc: string;
}

export interface CityGuide {
  id: string;
  name: string;
  /** Edition year, shown on the cover meta line. */
  year: number;
  /** Page count, shown on the cover meta line. */
  pages: number;
  /** Price of the guide, in SAR. */
  price: number;
  /** 0–5, one decimal. */
  rating: number;
  /** Number of buyers, shown next to the rating. */
  buyers: number;
  /** Tour discount granted with the guide, e.g. 10 (percent). */
  discountPercent: number;
  /** Promo code applied to tours from the same account. */
  discountCode: string;
  /** Order reference shown on the post-purchase page. */
  orderNumber: string;
  /** How many times the PDF may be re-downloaded. */
  downloadLimit: number;
  /** The guide's table of contents — the sales pitch. */
  contents: CityGuideContent[];
  /** Labels for the free-preview page thumbnails. */
  preview: string[];
}

export function useCityGuide(id: string) {
  const { locale } = useI18n();

  const guide = computed<CityGuide>(() => {
    const ar = locale.value === "ar";

    return {
      id,
      name: ar ? "الرياض" : "Riyadh",
      year: 2026,
      pages: 86,
      price: 29,
      rating: 4.9,
      buyers: 312,
      discountPercent: 10,
      discountCode: "RUH10",
      orderNumber: "G-20418",
      downloadLimit: 5,

      contents: ar
        ? [
            {
              title: "يوم واحد في الرياض",
              desc: "الديرة والمصمك وسوق الزل، وغداء نجدي، وغروب في البوليفارد",
            },
            {
              title: "يومين: الرياض والدرعية",
              desc: "الطريف والبجيري، ووادي حنيفة، وأفضل وقت للزيارة",
            },
            {
              title: "ثلاث أيام مع حافة العالم",
              desc: "نصائح السيارة والطريق وأوقات الدخول",
            },
            {
              title: "أكل وقهوة",
              desc: "مطاعم ومقاهي مختارة لكل حي",
            },
            {
              title: "معلومات عملية",
              desc: "المواصلات، الأسعار، اللبس، الأوقات، أرقام الطوارئ",
            },
            {
              title: "شركاؤنا في المدينة",
              desc: "عروض وخصومات من أماكن مموّلة، مكتوب عليها «مموّل»",
            },
          ]
        : [
            {
              title: "One day in Riyadh",
              desc: "Ad-Dirah, Masmak and Souq Al-Zal, a Najdi lunch and sunset on the Boulevard",
            },
            {
              title: "Two days: Riyadh & Diriyah",
              desc: "At-Turaif and Al-Bujairi, Wadi Hanifah, and the best time to visit",
            },
            {
              title: "Three days with the Edge of the World",
              desc: "Car and route tips and entry times",
            },
            {
              title: "Food & coffee",
              desc: "Hand-picked restaurants and cafés for every district",
            },
            {
              title: "Practical information",
              desc: "Transport, prices, dress, timings and emergency numbers",
            },
            {
              title: "Our partners in the city",
              desc: "Offers and discounts from sponsored places, marked “sponsored”",
            },
          ],

      preview: ar
        ? ["الفهرس", "اليوم الأول", "خريطة الديرة"]
        : ["Table of contents", "Day one", "Ad-Dirah map"],
    };
  });

  return { guide };
}
