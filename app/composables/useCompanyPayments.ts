import type { CompanyStat, PaymentTxn } from "~/types/company";

/**
 * Company payouts overview (`/company/payments`): balance tiles and the
 * transaction ledger. Demo data until the payments endpoint exists.
 */
export function useCompanyPayments() {
  const { t } = useI18n();
  const lt = useLocaleText();
  const { sar } = useMoney();

  const stats = computed<CompanyStat[]>(() => [
    { key: "held", label: t("company.payments.stats.held"), value: sar(48300), caption: t("company.payments.stats.held_caption"), tone: "info" },
    { key: "available", label: t("company.payments.stats.available"), value: sar(12750), caption: t("company.payments.stats.available_caption"), tone: "success" },
    { key: "transferred", label: t("company.payments.stats.transferred"), value: sar(96400), caption: t("company.payments.stats.transferred_caption") },
    {
      key: "commission",
      label: t("company.payments.stats.commission"),
      value: `${PLATFORM_COMMISSION_RATE * 100}%`,
      caption: t("company.payments.stats.commission_caption"),
      tone: "purple",
    },
  ]);

  const transactions = computed<PaymentTxn[]>(() => [
    { id: "1", date: lt("20 نوفمبر", "20 Nov"), booking: lt("#BK-0418 · العلا", "#BK-0418 · AlUla"), customer: lt("سارة محمد", "Sara Mohammed"), amount: 6360, isDeposit: true, commission: 636, net: 5724, status: "held" },
    { id: "2", date: lt("18 نوفمبر", "18 Nov"), booking: lt("#BK-0402 · الرياض", "#BK-0402 · Riyadh"), customer: lt("شركة نماء", "Namaa Co."), amount: 15000, commission: 1500, net: 13500, status: "held" },
    { id: "3", date: lt("14 نوفمبر", "14 Nov"), booking: lt("#BK-0377 · جدة", "#BK-0377 · Jeddah"), customer: lt("هيا العتيبي", "Haya Alotaibi"), amount: 4200, commission: 420, net: 3780, status: "available" },
    { id: "4", date: lt("10 نوفمبر", "10 Nov"), booking: lt("#BK-0361 · الدرعية", "#BK-0361 · Diriyah"), customer: lt("مجموعة نور", "Noor group"), amount: 9000, commission: 900, net: 8100, status: "available" },
    { id: "5", date: lt("2 نوفمبر", "2 Nov"), booking: lt("#BK-0340 · أبها", "#BK-0340 · Abha"), customer: lt("خالد العنزي", "Khalid Alanazi"), amount: 1200, commission: null, net: null, status: "refunded" },
    { id: "6", date: lt("28 أكتوبر", "28 Oct"), booking: lt("#BK-0322 · العلا", "#BK-0322 · AlUla"), customer: lt("ريم الحربي", "Reem Alharbi"), amount: 18600, commission: 1860, net: 16740, status: "transferred" },
  ]);

  return { stats, transactions };
}
