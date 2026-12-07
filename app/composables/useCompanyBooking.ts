import type { Booking, Traveler } from "~/types/company";

/**
 * A single booking (`/company/bookings/[id]`) and its traveler manifest
 * (`/company/bookings/[id]/travelers`).
 *
 * BACKEND DEPENDENCY: `GET company/bookings/{code}` and
 * `GET company/bookings/{code}/travelers` exist (backend reply §7), but their
 * fields aren't documented and can't be checked without a company token.
 * Until confirmed this returns `booking: null` (no sample booking, reference
 * or amounts) and the pages show "coming soon". Fields the pages need:
 *   booking: code, tour { id, title, city }, request_code?, date_from, date_to,
 *            travelers_count, status { value, label }, total, deposit_rate,
 *            timeline[] { key, label, date, state }, tasks[] { key, title,
 *            detail, done }, program[] (lines), customer { name, phone,
 *            contact_method { value, label } }
 *   travelers[]: index, name, category { value, label }, id_uploaded, phone,
 *                needs, room, complete
 * Cancelling and messaging the customer also need endpoints
 * (BACKEND_REQUESTS.md #20).
 */
export function useCompanyBooking(_bookingId: MaybeRefOrGetter<string>) {
  const available = false;

  const booking = computed<Booking | null>(() => null);

  const payout = computed(() =>
    booking.value ? payoutBreakdown(booking.value.total, booking.value.depositRate) : null
  );

  const travelers = computed<Traveler[]>(() => []);
  const completedTravelers = computed(() => travelers.value.filter((p) => p.complete).length);

  return { available, booking, payout, travelers, completedTravelers };
}
