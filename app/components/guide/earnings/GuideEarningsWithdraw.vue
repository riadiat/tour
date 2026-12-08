<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.earnings.withdraw_title") }}</h2>

    <div>
      <p class="text-[13px] text-fg-muted">{{ t("guide.earnings.available_now") }}</p>
      <p class="text-[28px] font-bold leading-tight text-fg">{{ available == null ? "—" : sar(available) }}</p>
    </div>

    <CompanyButton class="w-full" :disabled="!available || available <= 0 || busy" @click="emit('withdraw')">
      {{ busy ? t("guide.earnings.withdrawing") : t("guide.earnings.withdraw") }}
    </CompanyButton>
    <p v-if="error" class="-mt-2 text-[13px] text-danger" role="alert">{{ error }}</p>
    <p v-else-if="done" class="-mt-2 text-[13px] text-success" role="status">{{ t("guide.earnings.withdraw_done") }}</p>

    <!-- Each line: label on the start, value on the end. -->
    <dl v-if="details.length" class="flex flex-col gap-4 text-[13px]">
      <div v-for="d in details" :key="d.label" class="flex items-center justify-between gap-3">
        <dt class="text-fg-muted">{{ d.label }}</dt>
        <dd class="text-end font-semibold text-fg">{{ d.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  available: number | null;
  bank: string;
  autoPayout: string;
  lastPayout: string;
  busy?: boolean;
  error?: string;
  done?: boolean;
}>();
const emit = defineEmits<{ withdraw: [] }>();

const { t } = useI18n();
const { sar } = useMoney();

/** Only the lines the API actually filled. */
const details = computed(() =>
  [
    { label: t("guide.earnings.bank"), value: props.bank },
    { label: t("guide.earnings.auto"), value: props.autoPayout },
    { label: t("guide.earnings.last_payout"), value: props.lastPayout },
  ].filter((d) => d.value)
);
</script>
