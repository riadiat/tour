import type { Booking, Traveler } from "~/types/company";

/**
 * A single confirmed booking (`/company/bookings/[id]`) and its traveler
 * manifest (`/company/bookings/[id]/travelers`). Demo data until the bookings
 * endpoint exists; the shapes match what the API will return.
 */
export function useCompanyBooking(bookingId: MaybeRefOrGetter<string>) {
  const { t } = useI18n();
  const lt = useLocaleText();

  const ref_ = computed(() => `BK-0${toValue(bookingId)}`);

  const booking = computed<Booking>(() => ({
    id: toValue(bookingId),
    ref: ref_.value,
    title: lt("العلا · مجموعة سارة محمد", "AlUla · Sara Mohammed's group"),
    meta: lt(
      `حجز #${ref_.value} · من الطلب #RQ-0418 · 12–14 فبراير 2027 · 8 مسافرين`,
      `Booking #${ref_.value} · from request #RQ-0418 · 12–14 Feb 2027 · 8 travelers`
    ),
    status: { label: t("company.booking.status_awaiting_travelers"), tone: "info" },
    steps: [
      { key: "accepted", label: t("company.booking.steps.accepted"), caption: lt("20 نوفمبر", "20 Nov"), state: "done" },
      { key: "deposit", label: t("company.booking.steps.deposit"), caption: lt("20 نوفمبر", "20 Nov"), state: "done" },
      { key: "travelers", label: t("company.booking.steps.travelers"), caption: lt("4 من 8", "4 of 8"), state: "current" },
      { key: "final", label: t("company.booking.steps.final"), caption: lt("قبل 29 يناير", "Before 29 Jan"), state: "upcoming" },
      { key: "trip", label: t("company.booking.steps.trip"), caption: lt("12 فبراير", "12 Feb"), state: "upcoming" },
      { key: "done", label: t("company.booking.steps.done"), caption: "", state: "upcoming" },
    ],
    tasks: [
      {
        id: "stay",
        title: lt("تأكيد حجز الإقامة", "Confirm the accommodation"),
        detail: lt("نُزل البلدة القديمة · 4 غرف دور أرضي", "Old Town Lodge · 4 ground-floor rooms"),
        done: true,
      },
      {
        id: "guide",
        title: lt("تعيين المرشد المرافق", "Assign the escort guide"),
        detail: lt("ريم السبيعي · ترخيص ساري", "Reem Alsubaie · valid license"),
        done: true,
      },
      {
        id: "services",
        title: lt("تأكيد خدمات منصة رياديات", "Confirm Riadiat platform services"),
        detail: lt(
          "ورشة الفخار ✓ · العشاء النجدي (بانتظار تأكيد الطاهية)",
          "Pottery workshop ✓ · Najdi dinner (awaiting the chef)"
        ),
        done: false,
      },
      {
        id: "travelers",
        title: lt("استكمال قائمة المسافرين", "Complete the traveler list"),
        detail: lt("4 من 8 — أرسل تذكير للعميل", "4 of 8 — send the customer a reminder"),
        done: false,
      },
      {
        id: "meeting",
        title: lt("إرسال نقطة التجمع والبرنامج النهائي", "Send the meeting point and final program"),
        detail: lt("قبل الرحلة بـ 7 أيام", "7 days before the trip"),
        done: false,
      },
    ],
    program: [
      lt("اليوم 1 · الوصول، جولة البلدة القديمة، عشاء محلي", "Day 1 · Arrival, Old Town walk, local dinner"),
      lt("اليوم 2 · الحجر، غداء في مزرعة، جبل الفيل، مخيم", "Day 2 · Hegra, farm lunch, Elephant Rock, camp"),
      lt("اليوم 3 · ورشة فخار، السوق، المغادرة", "Day 3 · Pottery workshop, market, departure"),
    ],
    total: 21200,
    depositRate: 0.3,
    customer: {
      name: lt("سارة محمد", "Sara Mohammed"),
      phone: "05X XXX XXXX",
      contact: lt("واتساب · المنصة", "WhatsApp · Platform"),
    },
  }));

  const payout = computed(() => payoutBreakdown(booking.value.total, booking.value.depositRate));

  const travelers = computed<Traveler[]>(() => {
    const adult = lt("بالغ", "Adult");
    const child = lt("طفل", "Child");
    const room = (n: number) => lt(`غرفة ${n}`, `Room ${n}`);
    const filled = (index: number, name: string, category: string, roomNo: number, needs: string | null = null): Traveler => ({
      index, name, category, idUploaded: true, phone: "05X XXX XXXX", needs, room: room(roomNo), complete: true,
    });
    const empty = (index: number, category: string): Traveler => ({
      index, name: null, category, idUploaded: null, phone: null, needs: null, room: null, complete: false,
    });
    return [
      filled(1, lt("سارة محمد", "Sara Mohammed"), adult, 1),
      filled(2, lt("نورة محمد", "Noura Mohammed"), adult, 1),
      filled(3, lt("منيرة عبدالله", "Munira Abdullah"), lt("كبير سن", "Senior"), 2, lt("كرسي متحرك", "Wheelchair")),
      filled(4, lt("عبدالله محمد", "Abdullah Mohammed"), adult, 3),
      empty(5, adult),
      empty(6, adult),
      empty(7, child),
      empty(8, child),
    ];
  });

  const completedTravelers = computed(() => travelers.value.filter((p) => p.complete).length);

  return { booking, payout, travelers, completedTravelers };
}
