<template>
  <section class="bg-bg py-8 md:py-12">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <!-- Main column (start / right in RTL): account → banner → payment. -->
        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <!-- Account card swaps with the booking state. -->
          <CheckoutAccountMember
            v-if="accountState === 'member'"
            v-model:name="bookerName"
            v-model:email="bookerEmail"
            :errors="bookerErrors"
            :complete="bookerValid"
            @change="accountState = 'guest'"
          />
          <CheckoutAccountConfirmed v-else-if="accountState === 'verified'" />
          <CheckoutAccount v-else @verified="accountState = 'verified'" />

          <!-- Contextual banner: nudge (guest) or confirmation (verified). -->
          <CheckoutNotice v-if="accountState === 'guest'" :text="t('checkout.notice')" />
          <CheckoutNotice
            v-else-if="accountState === 'verified'"
            tone="success"
            :text="t('checkout.account.ready_banner')"
          />

          <CheckoutPayment
            v-model:selected="selectedPayment"
            :locked="!ready"
            :quote="priceableQuote"
          />

          <!-- Payment error (e.g. gateway unavailable, not enough seats). -->
          <CheckoutNotice v-if="payError" :text="payError" />
        </div>

        <!-- Booking summary (end / left in RTL). Shows first on mobile for
             context, sticks alongside the form on large screens. -->
        <aside
          class="order-first w-full lg:order-last lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0"
        >
          <!-- Party size rejected (too many for the date's seats, or the
               quote API said no): explain and offer to change it. -->
          <div v-if="bookingError" class="mb-4 flex flex-col gap-2">
            <CheckoutNotice :text="bookingError" />
            <NuxtLink
              :to="changeDateLink"
              class="self-start text-sm font-semibold text-primary hover:underline"
            >
              {{ t("checkout.summary.change_booking") }}
            </NuxtLink>
          </div>
          <CheckoutSummary
            :ready="ready"
            :blocked="!!bookingError"
            :contact-missing="contactMissing"
            :quote="priceableQuote"
            :tour-title="tourHeader?.title"
            :tour-image="tourHeader?.image"
            :tour-meta="tourHeader?.meta"
            :paying="paying"
            @pay="onPay"
          />
        </aside>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { parseAuthError } from "~/composables/useAuthApi";
import { departureKey } from "~/composables/useTourDetail";
import type { TourQuote } from "~/composables/useBooking";

// The checkout has three account states:
//   guest    → create account + verify email (payment locked)
//   verified → account just created, email verified (payment unlocked)
//   member   → signed-in Riadiat account, details pre-filled (payment unlocked)
// A `?state=` query previews any of them; otherwise a signed-in visitor starts
// as `member`, everyone else as `guest`. The summary + payment unlock when the
// account is `ready`. Tour, departure and travellers arrive as query params
// from the tour's booking card (?tour=&departure=&adults=&children=).
const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const api = useApi();
const { quote: fetchQuote, create } = useBooking();
const { isAuthenticated, user } = useAuth();

type AccountState = "guest" | "verified" | "member";
const states: AccountState[] = ["guest", "verified", "member"];
const queried = route.query.state as AccountState | undefined;

const accountState = ref<AccountState>(
  queried && states.includes(queried) ? queried : isAuthenticated.value ? "member" : "guest"
);
const selectedPayment = ref("applepay");
const ready = computed(() => accountState.value !== "guest");

// The booker (member state): seeded from the account, editable, and required
// before paying. The account is already loaded during SSR (plugins/
// auth-user.server.ts), so the immediate run fills the first paint; the watch
// only matters if it arrives later, and never overwrites edits.
const bookerName = ref("");
const bookerEmail = ref("");
watch(
  user,
  (u) => {
    if (!u) return;
    if (!bookerName.value) bookerName.value = u.name ?? "";
    if (!bookerEmail.value) bookerEmail.value = u.email ?? "";
  },
  { immediate: true }
);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bookerErrors = computed(() => {
  const name = bookerName.value.trim();
  const email = bookerEmail.value.trim();
  return {
    name: name ? null : t("checkout.account.err_name_required"),
    email: !email
      ? t("checkout.account.err_email_required")
      : EMAIL_RE.test(email)
        ? null
        : t("checkout.account.err_email_invalid"),
  };
});
const bookerValid = computed(() => !bookerErrors.value.name && !bookerErrors.value.email);
// Only the member card collects these; the other states don't pay without an account.
const contactMissing = computed(() => accountState.value === "member" && !bookerValid.value);

const tourId = computed(() => String(route.query.tour ?? ""));
const departureParam = computed(() => String(route.query.departure ?? ""));
// The URL's party size is only a request: it's checked against the date's
// seats below and by the quote API before anything can be paid.
const adults = computed(() => Math.max(1, Math.floor(Number(route.query.adults)) || 1));
const children = computed(() => Math.max(0, Math.floor(Number(route.query.children)) || 0));
const party = computed(() => adults.value + children.value);

interface ApiDeparture {
  id: number | null;
  date_from: string;
  date_to?: string | null;
  seats_remaining?: number | null;
}

// Tour header for the summary (title / image / meta lines) plus its
// departures, so the `?departure=` in the URL can be checked against them.
const tourReq = useAsyncData(
  () => `checkout-tour-${tourId.value}`,
  async () => {
    if (!tourId.value) return null;
    try {
      return (
        await api<{
          data: {
            title: string;
            image: string;
            location?: string | null;
            date_from?: string | null;
            date_to?: string | null;
            seats?: { remaining: number | null } | null;
            departures?: ApiDeparture[];
            presenters?: { items?: { name: string }[] };
          };
        }>(`tours/${tourId.value}`)
      ).data;
    } catch {
      return null;
    }
  },
  { watch: [tourId] }
);

const { data: tour } = await tourReq;

// Every departure of the tour (the base date comes back with id null).
const departures = computed<ApiDeparture[]>(() => {
  const d = tour.value;
  if (!d) return [];
  if (d.departures?.length) return d.departures;
  return d.date_from
    ? [{ id: null, date_from: d.date_from, date_to: d.date_to, seats_remaining: d.seats?.remaining }]
    : [];
});
// `?departure=` is the departure id, or "base" for the tour's own date.
const departure = computed(
  () => departures.value.find((dep) => departureKey(dep.id) === departureParam.value) ?? null
);

// Never default to another date: with no / an unknown `?departure=`, send the
// visitor back to the tour to pick one.
const changeDateLink = computed(() =>
  localePath({
    path: `/tours/${tourId.value}`,
    query: { departure: departureParam.value || undefined, pick_date: "1" },
  })
);
if (tourId.value && tour.value && !departure.value) {
  await navigateTo(changeDateLink.value, { replace: true });
}

// Live price box for the chosen departure — recomputed whenever the departure
// or party changes. A rejected quote (e.g. 422 "not enough seats") keeps the
// API's message for the page instead of silently showing no price.
const quoteReq = useAsyncData(
  () =>
    `checkout-quote-${tourId.value}-${departureParam.value}-${adults.value}-${children.value}`,
  async (): Promise<{ quote: TourQuote | null; error: string | null }> => {
    const dep = departure.value;
    if (!tourId.value || !dep) return { quote: null, error: null };
    try {
      return {
        quote: await fetchQuote(tourId.value, {
          departure_id: dep.id,
          date: dep.date_from,
          adults: adults.value,
          children: children.value,
        }),
        error: null,
      };
    } catch (e) {
      const err = parseAuthError(e);
      return {
        quote: null,
        error:
          err.status === 422
            ? (err.message ?? t("checkout.summary.quote_rejected"))
            : t("checkout.summary.quote_failed"),
      };
    }
  },
  { watch: [tourId, departureParam, adults, children] }
);
const { data: quoteRes } = await quoteReq;
const quote = computed(() => quoteRes.value?.quote ?? null);
const quoteError = computed(() => quoteRes.value?.error ?? null);

const departureLabel = computed(() => {
  const dep = departure.value;
  if (!dep) return "";
  const tag = dateLocaleTag(locale.value);
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
  const from = new Date(dep.date_from);
  const to = dep.date_to ? new Date(dep.date_to) : null;
  if (to && dep.date_to !== dep.date_from && !Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
    return new Intl.DateTimeFormat(tag, opts).formatRange(from, to);
  }
  return formatDisplayDate(dep.date_from, locale.value, opts);
});

const tourHeader = computed(() => {
  const d = tour.value;
  if (!d) return null;
  const meta = [d.location, departureLabel.value, d.presenters?.items?.[0]?.name].filter(
    Boolean
  ) as string[];
  return { title: d.title, image: d.image, meta };
});

// Seats left on the chosen date: the quote is authoritative once it answers.
const seatsLeft = computed(() => {
  const fromQuote = quote.value?.seats_remaining;
  return fromQuote !== undefined ? fromQuote : (departure.value?.seats_remaining ?? null);
});

// Why this party can't be booked as-is (null ⇒ it can). The API repeats these
// checks on quote and on booking; this just stops an obviously bad request.
const bookingError = computed<string | null>(() => {
  if (quoteError.value) return quoteError.value;
  const left = seatsLeft.value;
  if (left != null && party.value > left) {
    return left <= 0
      ? t("checkout.summary.sold_out")
      : t("checkout.summary.not_enough_seats", { count: left }, left);
  }
  return null;
});

// Never show a price for a party that can't be booked (e.g. 50 travellers on a
// date with 12 seats): the summary falls back to "—" until it's fixed.
const priceableQuote = computed(() => (bookingError.value ? null : quote.value));

// CheckoutPayment uses frontend ids; the API expects these snake_case values.
const METHOD_MAP: Record<string, string> = {
  applepay: "apple_pay",
  mada: "mada",
  card: "card",
  tamara: "tamara",
};

const paying = ref(false);
const payError = ref<string | null>(null);

async function onPay() {
  if (!tourId.value || !departure.value || paying.value) return;
  if (bookingError.value || !quote.value?.bookable || contactMissing.value) return;
  paying.value = true;
  payError.value = null;
  try {
    // The member card's (possibly edited) booker details; other states let the
    // backend fill them from the signed-in account.
    const contact =
      accountState.value === "member"
        ? { name: bookerName.value.trim(), email: bookerEmail.value.trim() }
        : {};
    const res = await create(tourId.value, {
      ...contact,
      departure_id: departure.value.id,
      date: departure.value.date_from,
      adults: adults.value,
      children: children.value,
      payment_method: METHOD_MAP[selectedPayment.value] ?? "card",
    });
    if (res.payment?.url) {
      // Hand off to MyFatoorah / Tamara.
      if (!import.meta.server) window.location.href = res.payment.url;
      return;
    }
    // A coupon made it free (payment === null) or inline checkout — either way
    // the booking exists; show its confirmation.
    await navigateTo(localePath(`/checkout/confirmed?code=${res.data.code}`));
  } catch (e) {
    const err = parseAuthError(e);
    payError.value = err.message ?? t("checkout.summary.pay_error");
    // Seats went while the visitor was on the page: re-quote for fresh numbers.
    if (err.reason === "not_enough_seats") await quoteReq.refresh();
    paying.value = false;
  }
}

useSeoMeta({
  title: () => t("checkout.seo_title"),
  description: () => t("checkout.seo_description"),
});
</script>
