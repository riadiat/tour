/** Share of every completed booking the platform keeps. */
export const PLATFORM_COMMISSION_RATE = 0.1;

export interface PayoutBreakdown {
  total: number;
  deposit: number;
  remaining: number;
  commission: number;
  net: number;
}

/**
 * Splits a booking total into what the customer pays now/later and what the
 * company finally receives. Pure, so offers, bookings and payments all agree.
 */
export function payoutBreakdown(total: number, depositRate = 0): PayoutBreakdown {
  const deposit = Math.round(total * depositRate);
  const commission = Math.round(total * PLATFORM_COMMISSION_RATE);
  return {
    total,
    deposit,
    remaining: total - deposit,
    commission,
    net: total - commission,
  };
}
