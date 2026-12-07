<template>
  <section class="bg-bg py-8 md:py-12">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <!-- Main column (start / right in RTL): account → banner → payment. -->
        <div class="flex min-w-0 flex-1 flex-col gap-6">
          <!-- Account card swaps with the booking state. -->
          <CheckoutAccountMember
            v-if="accountState === 'member'"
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

          <CheckoutPayment v-model:selected="selectedPayment" :locked="!ready" />

          <!-- Payment error (e.g. gateway unavailable, not enough seats). -->
          <CheckoutNotice v-if="payError" :text="payError" />
        </div>

        <!-- Booking summary (end / left in RTL). Shows first on mobile for
             context, sticks alongside the form on large screens. -->
        <aside
          class="order-first w-full lg:order-last lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0"
        >
          <CheckoutSummary
            :ready="ready"
            :quote="quote"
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

// The checkout has three account states:
//   guest    → create account + verify email (payment locked)
//   verified → account just created, email verified (payment unlocked)
//   member   → signed-in Riadiat account, details pre-filled (payment unlocked)
// A `?state=` query previews any of them; otherwise a signed-in visitor starts
// as `member`, everyone else as `guest`. The summary + payment unlock when the
// account is `ready`. Tour + travellers arrive as query params from the tour's
// booking card (?tour=&adults=&children=).
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const api = useApi();
const { quote: fetchQuote, create } = useBooking();
const token = useCookie("auth_token");

type AccountState = "guest" | "verified" | "member";
const states: AccountState[] = ["guest", "verified", "member"];
const queried = route.query.state as AccountState | undefined;

const accountState = ref<AccountState>(
  queried && states.includes(queried) ? queried : token.value ? "member" : "guest"
);
const selectedPayment = ref("applepay");
const ready = computed(() => accountState.value !== "guest");

const tourId = computed(() => String(route.query.tour ?? ""));
const adults = computed(() => Math.max(1, Number(route.query.adults) || 1));
const children = computed(() => Math.max(0, Number(route.query.children) || 0));

// Live price box — recomputed whenever the tour / party size changes.
const quoteReq = useAsyncData(
  () => `checkout-quote-${tourId.value}-${adults.value}-${children.value}`,
  async () => {
    if (!tourId.value) return null;
    try {
      return await fetchQuote(tourId.value, { adults: adults.value, children: children.value });
    } catch {
      return null;
    }
  },
  { watch: [tourId, adults, children] }
);

// Minimal tour fetch for the summary header (title / image / meta lines).
const tourHeaderReq = useAsyncData(
  () => `checkout-tour-${tourId.value}`,
  async () => {
    if (!tourId.value) return null;
    try {
      const d = (
        await api<{
          data: {
            title: string;
            image: string;
            location?: string | null;
            date_from?: string | null;
            presenters?: { items?: { name: string }[] };
          };
        }>(`tours/${tourId.value}`)
      ).data;
      const meta = [d.location, d.date_from, d.presenters?.items?.[0]?.name].filter(
        Boolean
      ) as string[];
      return { title: d.title, image: d.image, meta };
    } catch {
      return null;
    }
  },
  { watch: [tourId] }
);

// The quote and the header are independent: run both requests concurrently.
const [{ data: quote }, { data: tourHeader }] = await Promise.all([quoteReq, tourHeaderReq]);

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
  if (!tourId.value || paying.value) return;
  if (quote.value && !quote.value.bookable) return;
  paying.value = true;
  payError.value = null;
  try {
    // name/email are optional — the backend fills them from the signed-in
    // account; email is only needed for the invoice.
    const res = await create(tourId.value, {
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
    payError.value = parseAuthError(e).message ?? t("checkout.summary.pay_error");
    paying.value = false;
  }
}

useSeoMeta({
  title: () => t("checkout.seo_title"),
  description: () => t("checkout.seo_description"),
});
</script>
