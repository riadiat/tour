/**
 * Format a phone number for display with its country code:
 *   formatPhone("+966", "500000001")  → "+966 50 000 0001"
 *   formatPhone(null, "0500000001")   → "+966 50 000 0001"
 *   formatPhone("971", "501234567")   → "+971 501 234 567"
 *
 * `code` may be "+966", "966" or "00966". Without one the number is taken as
 * Saudi (the platform's home market) unless it already starts with 966.
 * Render the result inside `dir="ltr"`.
 */
export function formatPhone(code: string | number | null | undefined, phone: string | number | null | undefined): string {
  let national = String(phone ?? "").replace(/\D/g, "");
  if (!national) return "";
  let cc = String(code ?? "").replace(/\D/g, "").replace(/^00/, "");

  if (!cc) {
    cc = "966";
    if (national.startsWith("966") && national.length > 9) national = national.slice(3);
  } else if (national.startsWith(cc) && national.length > cc.length + 7) {
    national = national.slice(cc.length); // the code was stored inside the number too
  }
  national = national.replace(/^0+/, "");

  const grouped =
    cc === "966" && national.length === 9
      ? `${national.slice(0, 2)} ${national.slice(2, 5)} ${national.slice(5)}`
      : national.replace(/(\d{3})(?=\d)/g, "$1 ");
  return `+${cc} ${grouped}`;
}
