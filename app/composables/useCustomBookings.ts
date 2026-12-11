/**
 * Custom trips: the booking created when a customer accepts an offer
 * (offer cycle 2026-12-10 §4). Status: awaiting_deposit → confirmed →
 * completed, or cancelled. Our team confirms the deposit by hand.
 *
 *   provider (read only), `meta.counts` per status:
 *     GET tours/guide/custom-bookings?status=   · GET …/{code}
 *     GET company/custom-bookings?status=       · GET …/{code}
 *     `customer` is `{ name: first name, phone: null }` until the deposit is
 *     confirmed, then the full name and phone.
 *   customer, `meta.tabs` per tab:
 *     GET  tours/my/custom-bookings?tab=upcoming|past|cancelled · GET …/{code}
 *     POST tours/my/custom-bookings/{code}/cancel { reason? } — only while
 *          `can_cancel` (before the deposit); after it, 422 `invalid_status`.
 */
import type { CustomBookingView } from "~/composables/useOfferCycle";

export type CustomBookingScope = "guide" | "company" | "my";

export const PROVIDER_BOOKING_TABS = ["all", "awaiting_deposit", "confirmed", "completed", "cancelled"] as const;
export const MY_BOOKING_TABS = ["upcoming", "past", "cancelled"] as const;

const BASE: Record<CustomBookingScope, string> = {
  guide: "tours/guide/custom-bookings",
  company: "company/custom-bookings",
  my: "tours/my/custom-bookings",
};

/** One scope's list; `tab` is a status (provider) or upcoming/past/cancelled (customer). */
export function useCustomBookings(scope: CustomBookingScope, tab: MaybeRefOrGetter<string>) {
  const api = useApi();
  const { locale } = useI18n();
  const { toBooking } = useOfferCycle();

  const current = computed(() => toValue(tab));
  const query = computed(() =>
    scope === "my" ? { tab: current.value } : current.value === "all" ? {} : { status: current.value }
  );

  const request = useAsyncData(
    () => `custom-bookings-${scope}-${current.value}-${locale.value}`,
    () => api<unknown>(BASE[scope], { query: { ...query.value, per_page: 50 } })
  );

  const parsed = computed(() => rawList(request.data.value, "bookings"));
  const items = computed(() =>
    parsed.value.items.map(toBooking).filter((b): b is CustomBookingView => !!b && !!b.code)
  );

  // Tab sizes: `meta.counts` (provider) / `meta.tabs` (customer), kept across tab switches.
  const counts = useState<Record<string, number>>(`custom-bookings-counts-${scope}`, () => ({}));
  watch(
    () => request.data.value,
    (res) => {
      const meta = rawObj(rawObj(res)?.meta);
      const c = rawObj(meta?.counts) ?? rawObj(meta?.tabs);
      if (!c) return;
      const next: Record<string, number> = {};
      for (const [k, v] of Object.entries(c)) {
        const n = rawNum(v);
        if (n != null) next[k] = n;
      }
      if (scope !== "my" && next.all == null) next.all = Object.values(next).reduce((a, b) => a + b, 0);
      counts.value = next;
    },
    { immediate: true }
  );

  return {
    items,
    counts,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
  };
}

/** One booking by code; `null` on 404 (another account's code). */
export function useCustomBooking(scope: CustomBookingScope, code: MaybeRefOrGetter<string>) {
  const api = useApi();
  const { locale } = useI18n();
  const { toBooking } = useOfferCycle();

  return useAsyncData(
    () => `custom-booking-${scope}-${toValue(code)}-${locale.value}`,
    async () => {
      try {
        return toBooking(rawData(await api<unknown>(`${BASE[scope]}/${encodeURIComponent(toValue(code))}`)));
      } catch (err) {
        if (parseAuthError(err).status === 404) return null;
        throw err;
      }
    }
  );
}

/** Drop every cached custom-booking list (after accepting or cancelling). */
export function clearCustomBookings() {
  clearNuxtData((key) => key.startsWith("custom-booking"));
}

/**
 * Customer cancel, before the deposit only. Throws the API error
 * (422 `invalid_status` once the deposit is confirmed).
 */
export function useCancelCustomBooking() {
  const api = useApi();
  return async (code: string, reason?: string) => {
    await api(`tours/my/custom-bookings/${encodeURIComponent(code)}/cancel`, {
      method: "POST",
      body: reason?.trim() ? { reason: reason.trim() } : {},
    });
    await refreshNuxtData((key) => key.startsWith("custom-booking") || key === "my-trip-requests");
  };
}
