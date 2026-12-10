<template>
  <section class="bg-bg py-16">
    <div class="mx-auto flex max-w-xl flex-col items-center gap-3 px-4 text-center">
      <span class="flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent">
        <AppIcon :path="mdiClose" :size="40" />
      </span>
      <h1 class="text-2xl font-bold text-primary-darkest sm:text-3xl">
        {{ t("checkout.payment_error.title") }}
      </h1>

      <!-- A booking still held for payment: its reference, how long the seats
           stay held, and a retry that reopens payment for that booking. -->
      <template v-if="held">
        <p class="text-base text-fg-muted">{{ t("checkout.payment_error.subtitle") }}</p>
        <p class="text-sm text-fg">
          {{ t("checkout.payment_error.reference") }}
          <span class="font-bold" dir="ltr">{{ held.code }}</span>
        </p>
        <p v-if="heldUntilLabel" class="text-sm font-semibold text-accent-deep">
          {{ t("checkout.payment_error.held_until", { time: heldUntilLabel }) }}
        </p>

        <p v-if="retryError" class="text-sm font-semibold text-danger-deep" role="alert">{{ retryError }}</p>

        <div class="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-control bg-primary-fill px-6 py-3 text-sm font-bold text-white transition hover:bg-primary-fill-hover disabled:opacity-60"
            :disabled="retrying"
            :aria-busy="retrying || undefined"
            @click="retry"
          >
            <AppSpinner v-if="retrying" />
            {{ t("checkout.payment_error.retry") }}
          </button>
          <NuxtLink
            :to="localePath('/profile')"
            class="rounded-control border border-border px-6 py-3 text-sm font-semibold text-fg transition hover:bg-surface"
          >
            {{ t("checkout.payment_error.bookings") }}
          </NuxtLink>
        </div>
      </template>

      <!-- No (valid) booking reference: don't promise held seats. -->
      <template v-else>
        <p class="text-base text-fg-muted">{{ t("checkout.payment_error.generic") }}</p>
        <div class="mt-4 flex flex-wrap justify-center gap-3">
          <NuxtLink
            :to="localePath('/tours')"
            class="rounded-control bg-primary-fill px-6 py-3 text-sm font-bold text-white transition hover:bg-primary-fill-hover"
          >
            {{ t("checkout.payment_error.browse") }}
          </NuxtLink>
          <NuxtLink
            :to="localePath('/contact')"
            class="rounded-control border border-border px-6 py-3 text-sm font-semibold text-fg transition hover:bg-surface"
          >
            {{ t("checkout.payment_error.support") }}
          </NuxtLink>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";
import { parseAuthError } from "~/composables/useAuthApi";

// The gateway's failure return: /payment/error?result=…&reference=…. With a
// reference we load the booking: one still `pending_payment` inside its hold
// keeps the "seats held, try again" message and retries payment right here
// (POST tours/bookings/{code}/pay). A paid booking goes to its confirmation.
// No reference, or one that can't be loaded / is no longer held, gets a
// generic message (no mention of held seats) with links to tours and support.
const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const { get, resumePayment } = useBooking();

const reference = String(route.query.reference ?? route.query.code ?? "").trim();

// Booking endpoints need a session (same as /checkout/confirmed).
if (reference && !useAuth().isAuthenticated.value) {
  await navigateTo(localePath({ path: "/login", query: { redirect: route.fullPath } }));
}

const { data: booking } = await useAsyncData(`payment-error-${reference || "none"}`, async () => {
  if (!reference) return null;
  try {
    return await get(reference);
  } catch {
    return null;
  }
});

const PAID = ["confirmed", "ongoing", "completed"];
if (booking.value && PAID.includes(booking.value.status?.value ?? "")) {
  // Already paid (e.g. the visitor came back here later): show the ticket.
  await navigateTo(localePath({ path: "/checkout/confirmed", query: { code: booking.value.code } }), {
    replace: true,
  });
}

const heldUntil = booking.value?.payment?.held_until ?? null;
/** The booking whose seats are still held for payment (null ⇒ generic copy). */
const held = computed(() => {
  const b = booking.value;
  if (!b || b.status?.value !== "pending_payment") return null;
  if (heldUntil && Date.parse(heldUntil) <= Date.now()) return null;
  return b;
});
const heldUntilLabel = computed(() =>
  heldUntil ? formatDisplayDate(heldUntil, locale.value, { hour: "numeric", minute: "2-digit" }) : ""
);

const retrying = ref(false);
const retryError = ref<string | null>(null);
async function retry() {
  if (!held.value || retrying.value) return;
  retrying.value = true;
  retryError.value = null;
  try {
    // Hands off to the gateway (or opens the confirmation when nothing is due).
    await resumePayment(held.value.code);
  } catch (e) {
    retryError.value = parseAuthError(e).message ?? t("checkout.summary.pay_error");
    retrying.value = false;
  }
}

useSeoMeta({ title: () => t("checkout.payment_error.seo_title"), robots: "noindex" });
</script>
