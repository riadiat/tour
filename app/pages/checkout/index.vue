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
        </div>

        <!-- Booking summary (end / left in RTL). Shows first on mobile for
             context, sticks alongside the form on large screens. -->
        <aside
          class="order-first w-full lg:order-last lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0"
        >
          <CheckoutSummary :ready="ready" />
        </aside>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Thin composition point. The checkout has three account states:
//   guest    → create account + verify phone (payment locked)
//   verified → account just created, phone verified (payment unlocked)
//   member   → signed-in Riadiat account, details pre-filled (payment unlocked)
// `guest` advances to `verified` once the OTP completes; `member` can switch
// back to `guest` via "change account". A `?state=` query param previews any of
// them directly. Payment + summary CTA unlock whenever the account is `ready`.
const { t } = useI18n();
const route = useRoute();

type AccountState = "guest" | "verified" | "member";
const states: AccountState[] = ["guest", "verified", "member"];
const queried = route.query.state as AccountState | undefined;

const accountState = ref<AccountState>(
  queried && states.includes(queried) ? queried : "guest"
);
const selectedPayment = ref("applepay");
const ready = computed(() => accountState.value !== "guest");

useSeoMeta({
  title: () => t("checkout.seo_title"),
  description: () => t("checkout.seo_description"),
});
</script>
