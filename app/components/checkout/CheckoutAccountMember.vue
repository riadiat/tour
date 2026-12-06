<template>
  <!-- Account card for a signed-in Riadiat member: a teal "signed in" banner with
       a change-account action, then their pre-filled (editable) details. -->
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <h1 class="text-xl font-bold text-fg sm:text-2xl">{{ t("checkout.account.member_title") }}</h1>

    <!-- Status leads on the start edge, "change account" on the end edge. -->
    <div class="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-surface bg-primary/10 px-4 py-3">
      <span class="text-sm font-semibold text-primary-deep">{{ t("checkout.account.member_banner") }}</span>
      <button
        type="button"
        class="shrink-0 text-sm font-semibold text-primary hover:underline"
        @click="emit('change')"
      >
        {{ t("checkout.account.change_account") }}
      </button>
    </div>

    <!-- Name leads on the start edge (right in RTL), phone on the end edge. -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <CheckoutDisplayField v-model="name" :label="t('checkout.account.name_label')" />
      <CheckoutDisplayField v-model="phone" type="tel" :label="t('checkout.account.phone_label')" />
    </div>

    <div class="mt-4">
      <CheckoutDisplayField v-model="email" type="email" :label="t('checkout.account.email_invoice_label')" />
    </div>

    <p class="mt-3 text-xs leading-relaxed text-fg-muted">{{ t("checkout.account.member_note") }}</p>
  </section>
</template>

<script setup lang="ts">
const emit = defineEmits<{ change: [] }>();
const { t } = useI18n();

// Seeded from the signed-in account (useAuth); editable before paying. The
// stored user has no phone, so that field starts empty.
const { user } = useAuth();
const name = ref(user.value?.name ?? "");
const phone = ref("");
const email = ref(user.value?.email ?? "");
</script>
