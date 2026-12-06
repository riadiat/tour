/**
 * Locale-aware SAR formatting. Digits stay Latin (the project convention, see
 * the tour cards); only the currency label follows the active locale.
 */
export function useMoney() {
  const { t } = useI18n();

  const number = (n: number) => n.toLocaleString("en-US");
  const sar = (n: number) => `${number(n)} ${t("tours.currency")}`;

  return { number, sar };
}
