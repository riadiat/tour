<template>
  <!-- Account card for a signed-in Riadiat member: a teal "signed in" banner with
       a change-account action, then their pre-filled (editable) details. The
       page owns the values (seeded from the session, validated before paying). -->
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <h1 class="text-xl font-bold text-fg sm:text-2xl">{{ t("checkout.account.member_title") }}</h1>

    <!-- Status leads on the start edge, "change account" on the end edge. The
         "we filled your details" message only shows once they really are. -->
    <div
      class="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-surface px-4 py-3"
      :class="complete ? 'bg-primary/10' : 'bg-warning/10'"
    >
      <span class="text-sm font-semibold" :class="complete ? 'text-primary-deep' : 'text-fg'">
        {{ complete ? t("checkout.account.member_banner") : t("checkout.account.member_banner_incomplete") }}
      </span>
      <button
        type="button"
        class="shrink-0 text-sm font-semibold text-primary-deep hover:underline"
        @click="emit('change')"
      >
        {{ t("checkout.account.change_account") }}
      </button>
    </div>

    <!-- Name leads on the start edge (right in RTL), email on the end edge. -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <CheckoutDisplayField
        v-model="name"
        :label="t('checkout.account.name_label')"
        :error="errors.name"
        autocomplete="name"
        required
      />
      <CheckoutDisplayField
        v-model="email"
        type="email"
        :label="t('checkout.account.email_invoice_label')"
        :error="errors.email"
        autocomplete="email"
        required
      />
    </div>

    <p class="mt-3 text-xs leading-relaxed text-fg-muted">{{ t("checkout.account.member_note") }}</p>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  /** Per-field messages from the page's validation (null ⇒ valid). */
  errors: { name: string | null; email: string | null };
  /** Both fields are filled and valid. */
  complete: boolean;
}>();
const emit = defineEmits<{ change: [] }>();
const name = defineModel<string>("name", { required: true });
const email = defineModel<string>("email", { required: true });
const { t } = useI18n();
</script>
