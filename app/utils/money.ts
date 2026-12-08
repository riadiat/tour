/**
 * Money as the tour pages show it: grouped Western digits, up to 2 decimals,
 * then the locale's currency label (`tours.currency` → "ر.س" / "SAR"), e.g.
 * "4,900 ر.س" or "233.33 ر.س". The API's ISO code ("SAR") is never shown raw.
 */
export function formatMoney(amount: number | string | null | undefined, currencyLabel: string): string {
  const n = Number(amount) || 0;
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currencyLabel}`;
}
