import {
  mdiMapMarkerOutline,
  mdiCalendarBlankOutline,
  mdiAccountGroupOutline,
  mdiCashMultiple,
  mdiRoomServiceOutline,
  mdiNoteTextOutline,
} from "@mdi/js";
import type { OfferDraft, OfferForm } from "~/types/company";

/**
 * Offer builder for one customer request (`/company/requests/[id]/offer`).
 * Provides the request summary, the pre-filled draft and the submit action.
 * Demo data until the offers endpoint exists — `submit` is the single seam to
 * replace with a `useApi()` call.
 */
export function useCompanyOffer(requestId: MaybeRefOrGetter<string>) {
  const lt = useLocaleText();
  const loading = ref(false);

  const draft = computed<OfferDraft>(() => ({
    requestRef: `RQ-0${toValue(requestId)}`,
    title: lt("العلا · مجموعة 8 أشخاص", "AlUla · Group of 8"),
    travelers: 8,
    facts: [
      { icon: mdiMapMarkerOutline, text: lt("العلا · 3 أيام", "AlUla · 3 days") },
      {
        icon: mdiCalendarBlankOutline,
        text: lt("12–14 فبراير 2027 (مرن ± 3)", "12–14 Feb 2027 (flexible ± 3)"),
      },
      { icon: mdiAccountGroupOutline, text: lt("6 بالغين · 2 أطفال", "6 adults · 2 children") },
      { icon: mdiCashMultiple, text: lt("2,000–3,500 ر.س للشخص", "SAR 2,000–3,500 per person") },
      {
        icon: mdiRoomServiceOutline,
        text: lt("إقامة · مواصلات · مرشد · تجارب", "Stay · Transport · Guide · Experiences"),
      },
      {
        icon: mdiNoteTextOutline,
        text: lt(
          "معنا كبار سن، نفضّل نُزل تراثي ومشي قليل",
          "Elderly travelers with us — prefer a heritage lodge and little walking"
        ),
      },
    ],
    stay: {
      name: lt("نُزل البلدة القديمة", "Old Town Lodge"),
      meta: lt("4 غرف دور أرضي · ليلتين", "4 ground-floor rooms · 2 nights"),
      rating: 4.7,
    },
    services: [
      {
        id: "najdi-dinner",
        title: lt("عشاء نجدي", "Najdi dinner"),
        meta: lt("طاهية · العلا", "Chef · AlUla"),
        price: 900,
      },
      {
        id: "pottery",
        title: lt("ورشة فخار", "Pottery workshop"),
        meta: lt("حرفية · العلا", "Artisan · AlUla"),
        price: 700,
      },
      {
        id: "photo",
        title: lt("جلسة تصوير للمجموعة", "Group photo session"),
        meta: lt("مصورة · العلا", "Photographer · AlUla"),
        price: 600,
      },
    ],
    form: {
      price: 2650,
      dates: lt("12–14 فبراير 2027", "12–14 Feb 2027"),
      deposit: 30,
      validity: lt("حتى 30 نوفمبر", "Until 30 Nov"),
      days: [
        lt(
          "الوصول، التسكين، جولة مشي في البلدة القديمة وقت الغروب، عشاء محلي",
          "Arrival, check-in, sunset walk through the Old Town, local dinner"
        ),
        lt(
          "الحجر مع مرشد، غداء في مزرعة، جبل الفيل، مخيم وعشاء تحت النجوم",
          "Hegra with a guide, farm lunch, Elephant Rock, camp dinner under the stars"
        ),
        lt("ورشة فخار، تسوق في سوق البلدة، المغادرة", "Pottery workshop, Old Town market, departure"),
      ],
      includes: ["stay", "transport", "guide", "tickets", "breakfast"],
      services: ["najdi-dinner", "pottery"],
      cancellation: lt("مجاني حتى 7 أيام قبل الرحلة", "Free up to 7 days before the trip"),
      refund: lt("50% حتى 3 أيام", "50% up to 3 days"),
      message: lt(
        "حياكم الله! جهزنا برنامج مريح لكبار السن، والغرف كلها في الدور الأرضي. نقدر نضيف رحلة منطاد إذا حبيتوا.",
        "Welcome! We built a relaxed program for elderly travelers, all rooms are on the ground floor. We can add a balloon ride if you like."
      ),
    },
  }));

  /** Sends (or saves as draft) the offer. No endpoint yet — resolves locally. */
  async function submit(_values: OfferForm, _opts: { draft?: boolean } = {}) {
    loading.value = true;
    try {
      // TODO(api): await useApi()(`company/requests/${toValue(requestId)}/offers`, { method: "POST", body })
      await Promise.resolve();
    } finally {
      loading.value = false;
    }
  }

  return { draft, loading, submit };
}
