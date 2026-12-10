import type { ApiResponse, Labeled } from "~/types";

/**
 * The booking + payment flow from the Riadiat tours API, in one place
 * (see Riadiat_Tours.postman_collection.json → "الحجز والدفع وحجوزاتي").
 * Built on `useApi()`, so it inherits the JSON Accept header, bearer token and
 * x-localization header. The order is:
 *
 *   quote  →  (sign in)  →  create  →  payment gateway  →  /payment/success
 *          →  get(reference|code)  →  confirmation page.
 *
 * Methods return the unwrapped `data` (or the full `{ data, payment }` envelope
 * where the caller needs the payment handoff) and throw ofetch `FetchError`s —
 * pages catch those and surface them via `parseAuthError()`.
 */

export interface QuoteLine {
  key: string;
  label: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface PaymentMethodOption {
  value: string;
  label: string;
  /** Tamara instalment hint ("3 × 333.33"), otherwise null. */
  instalments?: { count: number; amount: number } | null;
}

/**
 * The departure a quote / booking is for. `departure_id` is null for the
 * tour's own base date (the API returns that departure with `id: null`);
 * `date` is its ISO start date, sent alongside so the two can be cross-checked.
 * See BACKEND_REQUESTS.md — the API must validate seats against this departure.
 */
export interface DepartureRef {
  departure_id: number | null;
  date: string;
}

/** POST tours/{id}/quote body — recomputed on every pax / coupon change. */
export interface QuoteBody extends DepartureRef {
  adults: number;
  children?: number;
  coupon?: string | null;
  /** Book the whole tour privately: one group price (`private_tour.price`). */
  is_private?: boolean;
  /** Tour gifts added to the booking (not accepted by the API yet). */
  gift_ids?: string[];
}

/** POST tours/{id}/quote `data` — the authoritative price breakdown. */
export interface TourQuote {
  lines: QuoteLine[];
  subtotal: number;
  discount: { code: string; amount: number } | null;
  total: number;
  /** VAT is *included* in `total`; `amount` is the portion already inside it. */
  tax: { rate: number; amount: number; included: boolean };
  currency: string;
  bookable: boolean;
  seats_remaining: number | null;
  cancellation_policy: { value: string; label: string; summary: string };
  payment_methods: PaymentMethodOption[];
}

/** POST tours/{id}/bookings body. */
export interface CreateBookingBody extends DepartureRef {
  adults: number;
  children?: number;
  coupon?: string | null;
  is_private?: boolean;
  gift_ids?: string[];
  payment_method: string;
  name?: string;
  phone?: string;
  email?: string;
  is_gift?: boolean;
  gift_recipient_name?: string;
  gift_recipient_phone?: string;
}

/** The payment handoff returned by create / pay. */
export interface PaymentHandoff {
  /** Redirect the browser here (MyFatoorah / Tamara) when present. */
  url?: string | null;
  /** HyperPay inline checkout payload, when `url` is null. */
  checkout?: Record<string, unknown> | null;
}

export interface BookingDetail {
  code: string;
  status: Labeled;
  display_status: Labeled;
  tour: { id: number; title: string; image: string; location?: string | null; city_id?: number | null };
  trip_date?: string | null;
  starts_at?: string | null;
  participants: { adults: number; children: number; total: number };
  booker?: { name: string; phone: string; email?: string | null } | null;
  gift?: { recipient_name?: string; recipient_phone?: string } | null;
  travelers?: string[];
  price: {
    adult_price: number;
    children_price: number;
    subtotal: number;
    discount: number;
    total: number;
    tax: number;
    currency: string;
  };
  payment?: {
    method?: Labeled | null;
    reference?: string | null;
    paid_at?: string | null;
    held_until?: string | null;
  } | null;
  /** Present only once the booking is confirmed (otherwise null). */
  ticket?: {
    qr_value: string;
    pdf_url?: string | null;
    calendar_url?: string | null;
    /** Wallet passes (requested from the backend; buttons show only when sent). */
    apple_wallet_url?: string | null;
    google_wallet_url?: string | null;
  } | null;
  before_trip?: {
    meeting_point?: { name: string; map_link?: string | null } | null;
    guide?: { name: string; photo?: string | null; phone?: string | null } | null;
  } | null;
  cancellation?: {
    policy?: Labeled;
    can_cancel?: boolean;
    free_until?: string | null;
    refund_if_cancelled_now?: number | null;
    cancelled_at?: string | null;
    reason?: string | null;
    refund_amount?: number | null;
    refunded_at?: string | null;
  } | null;
}

export function useBooking() {
  const api = useApi();
  const localePath = useLocalePath();

  /** Fetch a token-protected file (PDF/ICS) as a Blob and trigger a download. */
  async function downloadFile(path: string, filename: string) {
    if (import.meta.server) return;
    const blob = await api<Blob>(path, { responseType: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return {
    /** POST tours/{id}/quote — the price box / payment summary. */
    async quote(tourId: string | number, body: QuoteBody) {
      const res = await api<ApiResponse<TourQuote>>(`tours/${tourId}/quote`, {
        method: "POST",
        body,
      });
      return res.data;
    },

    /** POST tours/{id}/bookings — holds seats 30 min and opens payment. */
    create(tourId: string | number, body: CreateBookingBody) {
      return api<{ data: BookingDetail; payment: PaymentHandoff | null }>(
        `tours/${tourId}/bookings`,
        { method: "POST", body }
      );
    },

    /** GET tours/bookings/{code|reference} — the confirmation page / ticket. */
    async get(codeOrReference: string) {
      const res = await api<ApiResponse<BookingDetail>>(`tours/bookings/${codeOrReference}`);
      return res.data;
    },

    /** POST tours/bookings/{code}/pay — reopen payment for a pending booking. */
    pay(code: string, body?: { payment_method?: string }) {
      return api<{ data: BookingDetail; payment: PaymentHandoff | null }>(
        `tours/bookings/${code}/pay`,
        { method: "POST", body: body ?? {} }
      );
    },

    /**
     * "Complete payment" for a `pending_payment` booking: reopens payment and
     * hands off to the gateway when it returns a URL, otherwise (inline / free)
     * opens the booking's confirmation page.
     */
    async resumePayment(code: string, body?: { payment_method?: string }) {
      const res = await api<{ data: BookingDetail; payment: PaymentHandoff | null }>(
        `tours/bookings/${code}/pay`,
        { method: "POST", body: body ?? {} }
      );
      if (res.payment?.url) {
        if (!import.meta.server) window.location.href = res.payment.url;
        return res;
      }
      await navigateTo(localePath(`/checkout/confirmed?code=${res.data.code}`));
      return res;
    },

    /** POST tours/bookings/{code}/cancel — frees seats, records any refund. */
    async cancel(code: string, reason?: string) {
      const res = await api<ApiResponse<BookingDetail>>(`tours/bookings/${code}/cancel`, {
        method: "POST",
        body: { reason },
      });
      return res.data;
    },

    /** PUT tours/bookings/{code}/travelers — replaces the companions list. */
    async setTravelers(code: string, travelers: string[]) {
      const res = await api<ApiResponse<BookingDetail>>(`tours/bookings/${code}/travelers`, {
        method: "PUT",
        body: { travelers },
      });
      return res.data;
    },

    /** GET tours/bookings/{code}/ticket — downloads the A5 PDF ticket. */
    downloadTicket(code: string) {
      return downloadFile(`tours/bookings/${code}/ticket`, `ticket-${code}.pdf`);
    },

    /** GET tours/bookings/{code}/calendar — downloads the .ics event. */
    downloadCalendar(code: string) {
      return downloadFile(`tours/bookings/${code}/calendar`, `trip-${code}.ics`);
    },
  };
}
