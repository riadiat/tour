import type { CompanyStat, PaymentTxn } from "~/types/company";

/**
 * Company payouts overview (`/company/payments`): balance tiles and the
 * transaction ledger.
 *
 * BACKEND DEPENDENCY: `GET company/payments` exists (backend reply §7), but its
 * response fields are not documented and can't be checked without a company
 * token; `platform_fee` and `payout_status` are always `null` today. Until the
 * shape is confirmed this returns no data and `available: false`, so the page
 * shows "coming soon" instead of sample balances. Fields the page needs:
 *   totals { held, available, transferred } (SAR numbers), commission_rate,
 *   items[] { id, date, booking_code, tour_title, city, customer_name, amount,
 *             is_deposit, platform_fee, net, payout_status { value, label } },
 *   meta (pagination).
 */
export function useCompanyPayments() {
  const available = false;
  const stats = computed<CompanyStat[]>(() => []);
  const transactions = computed<PaymentTxn[]>(() => []);

  return { available, stats, transactions };
}
