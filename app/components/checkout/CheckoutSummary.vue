<template>
  <div class="overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-black/5">
    <!-- Cover. Fixed width/height (not sizes="100vw") so it renders crisp. -->
    <NuxtImg
      src="/hero/diriyah.png"
      :alt="t('checkout.summary.image_alt')"
      width="420"
      height="170"
      class="h-[170px] w-full object-cover"
    />

    <div class="flex flex-col gap-4 p-5">
      <h2 class="text-lg font-bold leading-snug text-fg">{{ t("checkout.summary.tour_title") }}</h2>

      <!-- Meta rows — emoji glyphs live in the i18n strings to match the design. -->
      <ul class="flex flex-col gap-2 text-sm text-fg-muted">
        <li>{{ t("checkout.summary.date") }}</li>
        <li>{{ t("checkout.summary.location") }}</li>
        <li>{{ t("checkout.summary.guide") }}</li>
      </ul>

      <hr class="border-border" />

      <!-- Price breakdown: label leads (start), amount on the end edge. -->
      <dl class="flex flex-col gap-2.5 text-sm">
        <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t(row.label) }}</dt>
          <dd class="font-semibold text-fg">{{ t(row.value) }}</dd>
        </div>
      </dl>

      <hr class="border-border" />

      <div class="flex items-center justify-between gap-3">
        <span class="text-base font-bold text-fg">{{ t("checkout.summary.total") }}</span>
        <span class="text-xl font-extrabold text-primary-deep">{{ t("checkout.summary.total_value") }}</span>
      </div>

      <!-- Cancellation policy -->
      <div class="rounded-surface bg-surface-muted p-3">
        <p class="text-sm font-semibold text-fg">{{ t("checkout.summary.cancellation_title") }}</p>
        <p class="mt-1 text-xs leading-relaxed text-fg-muted">
          {{ t("checkout.summary.cancellation_detail") }}
        </p>
      </div>

      <!-- CTA: locked (grey) until the account is ready, then the ember pay button. -->
      <button
        type="button"
        :disabled="!ready"
        class="w-full rounded-control py-3.5 text-base font-bold transition"
        :class="
          ready
            ? 'bg-accent text-white hover:bg-accent-deep'
            : 'cursor-not-allowed bg-surface-muted text-fg-subtle'
        "
      >
        {{ ready ? t("checkout.summary.cta_pay") : t("checkout.summary.cta_locked") }}
      </button>

      <p class="text-center text-xs leading-relaxed text-fg-muted">
        {{ t("checkout.summary.secure_note") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ ready: boolean }>();

const { t } = useI18n();

const rows = [
  { label: "checkout.summary.adults", value: "checkout.summary.adults_price" },
  { label: "checkout.summary.children", value: "checkout.summary.children_price" },
  { label: "checkout.summary.tax", value: "checkout.summary.tax_value" },
] as const;
</script>
