<template>
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <!-- Header: title block leads (start), "have account" link on the end edge.
         Stacks on mobile. -->
    <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="text-xl font-bold text-fg sm:text-2xl">{{ t("checkout.account.title") }}</h1>
        <p class="text-sm text-fg-muted">{{ t("checkout.account.subtitle") }}</p>
      </div>
      <NuxtLink
        :to="localePath('/login')"
        class="shrink-0 text-sm font-semibold text-primary hover:underline"
      >
        {{ t("checkout.account.have_account") }}
      </NuxtLink>
    </div>

    <!-- Social sign-in: Apple leads on the start edge (right in RTL), Google on
         the end edge — matching the design. -->
    <div class="mt-5 flex flex-col gap-2.5 sm:flex-row">
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-2 rounded-control bg-[#111111] py-3 text-sm font-semibold text-white transition hover:bg-black"
      >
        <AppIcon :path="mdiApple" :size="18" />
        {{ t("checkout.account.apple") }}
      </button>
      <button
        type="button"
        class="flex flex-1 items-center justify-center gap-2 rounded-control border border-border bg-surface py-3 text-sm font-semibold text-fg transition hover:border-primary/40"
      >
        <span class="font-bold">G</span>
        {{ t("checkout.account.google") }}
      </button>
    </div>

    <!-- Divider -->
    <div class="mt-5 flex items-center gap-3">
      <span class="h-px flex-1 bg-border" />
      <span class="text-xs text-fg-subtle">{{ t("checkout.account.divider") }}</span>
      <span class="h-px flex-1 bg-border" />
    </div>

    <!-- Phone + resend: field leads, resend button on the end edge. -->
    <div class="mt-5 flex items-end gap-2.5">
      <div class="flex-1">
        <AppTextField
          name="checkout-phone"
          type="tel"
          autocomplete="tel"
          :label="t('checkout.account.phone_label')"
          :placeholder="t('checkout.account.phone_ph')"
        />
      </div>
      <button
        type="button"
        :disabled="resendSeconds > 0"
        class="shrink-0 rounded-control border border-border px-4 py-2.5 text-sm font-semibold text-fg-muted transition enabled:hover:border-primary/40 disabled:opacity-70"
        @click="restartTimer"
      >
        {{ resendSeconds > 0 ? t("checkout.account.resend_in", { time: mmss }) : t("checkout.account.resend") }}
      </button>
    </div>

    <!-- OTP -->
    <div class="mt-4 flex flex-col gap-2">
      <label class="text-sm font-medium text-fg">{{ t("checkout.account.otp_label") }}</label>
      <AuthOtp v-model="otp" @complete="emit('verified')" />
    </div>

    <!-- Name + email: name leads on the start edge, email on the end edge. -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <AppTextField
        name="checkout-name"
        autocomplete="name"
        :label="t('checkout.account.name_label')"
        :placeholder="t('checkout.account.name_ph')"
      />
      <AppTextField
        name="checkout-email"
        type="email"
        autocomplete="email"
        :label="t('checkout.account.email_label')"
        :placeholder="t('checkout.account.email_ph')"
      />
    </div>

    <!-- Consents -->
    <div class="mt-5 flex flex-col gap-3">
      <CheckoutCheckbox v-model="agree">{{ t("checkout.account.agree") }}</CheckoutCheckbox>
      <CheckoutCheckbox v-model="marketing">{{ t("checkout.account.marketing") }}</CheckoutCheckbox>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiApple } from "@mdi/js";

// Emitted once the 4-digit code is complete — the page flips to the verified
// state (unlocks payment, enables the summary CTA).
const emit = defineEmits<{ verified: [] }>();

const { t } = useI18n();
const localePath = useLocalePath();

const otp = ref("");
const agree = ref(false);
const marketing = ref(false);

// Resend countdown — client-only so SSR doesn't lock the timer into the markup.
const resendSeconds = ref(42);
let timer: ReturnType<typeof setInterval> | undefined;
const mmss = computed(() => {
  const m = Math.floor(resendSeconds.value / 60);
  const s = resendSeconds.value % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
});
function restartTimer() {
  resendSeconds.value = 42;
  startTimer();
}
function startTimer() {
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (resendSeconds.value > 0) resendSeconds.value--;
    else if (timer) clearInterval(timer);
  }, 1000);
}
onMounted(startTimer);
onBeforeUnmount(() => timer && clearInterval(timer));
</script>
