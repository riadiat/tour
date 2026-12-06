import { mdiTrophyOutline, mdiAlertOutline } from "@mdi/js";
import type { CompanyStat, ReportInsight, ReportPeriod, TourReport } from "~/types/company";

/** Demo scale per period, so switching periods visibly changes the numbers. */
const PERIOD_SCALE: Record<ReportPeriod, number> = { "30d": 1, quarter: 3, year: 11 };

/**
 * Performance reports (`/company/reports`): KPI tiles, per-tour table and the
 * two highlight cards, for the selected period. Demo data until the reports
 * endpoint exists — `period` is the only input the API will need.
 */
export function useCompanyReports() {
  const { t } = useI18n();
  const lt = useLocaleText();
  const { sar } = useMoney();

  const period = ref<ReportPeriod>("30d");
  const scale = computed(() => PERIOD_SCALE[period.value]);

  const tours = computed<TourReport[]>(() =>
    [
      { id: "diriyah", name: lt("جولة الدرعية التاريخية", "Historic Diriyah tour"), bookings: 32, occupancy: 92, revenue: 12800, rating: 4.9, cancellations: 1 },
      { id: "alula", name: lt("العلا — يومين بين الجبال", "AlUla — two days in the mountains"), bookings: 18, occupancy: 72, revenue: 30600, rating: 4.8, cancellations: 2 },
      { id: "jeddah", name: lt("جدة التاريخية — البلد", "Historic Jeddah — Al-Balad"), bookings: 21, occupancy: 70, revenue: 7350, rating: 4.2, cancellations: 4 },
      { id: "edge", name: lt("حافة العالم — الغروب", "Edge of the World — sunset"), bookings: 15, occupancy: 60, revenue: 5250, rating: 4.6, cancellations: 0 },
    ].map((r) => ({
      ...r,
      bookings: r.bookings * scale.value,
      revenue: r.revenue * scale.value,
      cancellations: r.cancellations * scale.value,
    }))
  );

  const stats = computed<CompanyStat[]>(() => [
    { key: "bookings", label: t("company.reports.stats.bookings"), value: String(86 * scale.value), caption: t("company.reports.stats.bookings_caption"), tone: "teal" },
    { key: "revenue", label: t("company.reports.stats.revenue"), value: sar(68400 * scale.value), caption: t("company.reports.stats.revenue_caption"), tone: "teal" },
    { key: "occupancy", label: t("company.reports.stats.occupancy"), value: "78%", caption: t("company.reports.stats.occupancy_caption"), tone: "teal" },
    { key: "rating", label: t("company.reports.stats.rating"), value: "4.7 ★", caption: t("company.reports.stats.rating_caption", { count: 64 * scale.value }), tone: "teal" },
  ]);

  const insights = computed<ReportInsight[]>(() => [
    {
      key: "best",
      tone: "success",
      icon: mdiTrophyOutline,
      title: t("company.reports.best"),
      body: lt(
        "جولة الدرعية التاريخية: امتلاء 92% وتقييم 4.9. فكّر تضيف موعد ثاني في نفس الأسبوع.",
        "Historic Diriyah tour: 92% occupancy and a 4.9 rating. Consider adding a second date the same week."
      ),
    },
    {
      key: "attention",
      tone: "warning",
      icon: mdiAlertOutline,
      title: t("company.reports.attention"),
      body: lt(
        "جدة التاريخية: 4 إلغاءات وتقييم 4.2. أكثر ملاحظة في التقييمات: تأخر وقت التجمع.",
        "Historic Jeddah: 4 cancellations and a 4.2 rating. Top review complaint: late meeting time."
      ),
    },
  ]);

  return { period, stats, tours, insights };
}
