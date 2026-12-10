<template>
  <section class="flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.earnings.withdraw_title") }}</h2>

    <!-- `GET tours/guide/payouts` (useGuidePayouts). Totals show once it answers. -->
    <dl v-if="payouts && (payouts.earned != null || payouts.paid != null)" class="grid grid-cols-2 gap-3">
      <div class="flex flex-col gap-1 rounded-control bg-bg p-3">
        <dt class="text-meta text-fg-muted">{{ t("guide.earnings.payouts.earned") }}</dt>
        <dd class="text-lg font-bold text-fg">{{ money(payouts.earned) }}</dd>
      </div>
      <div class="flex flex-col gap-1 rounded-control bg-bg p-3">
        <dt class="text-meta text-fg-muted">{{ t("guide.earnings.payouts.paid") }}</dt>
        <dd class="text-lg font-bold text-fg">{{ money(payouts.paid) }}</dd>
      </div>
    </dl>

    <!--
      Withdrawals aren't open on the backend (no POST yet): the button stays
      disabled; `can_request` will say when they open.
    -->
    <CompanyButton class="w-full" disabled :title="note">
      {{ t("guide.earnings.withdraw") }}
    </CompanyButton>
    <p class="-mt-2 text-meta text-fg-muted">{{ note }}</p>

    <NuxtLink
      v-if="payouts && !payouts.hasBankAccount"
      :to="`${localePath('/guide/settings')}#bank`"
      class="text-sm text-primary-deep transition hover:text-primary-deep"
    >
      {{ t("guide.earnings.payouts.add_bank") }}
    </NuxtLink>

    <div v-if="payouts?.items.length" class="flex flex-col gap-2 border-t border-border pt-3">
      <h3 class="text-sm font-bold text-fg">{{ t("guide.earnings.payouts.history") }}</h3>
      <ul class="flex flex-col gap-2">
        <li v-for="p in payouts.items" :key="p.id" class="flex items-center justify-between gap-3 text-sm">
          <span class="flex flex-col">
            <span class="text-fg">{{ p.date || "—" }}</span>
            <span v-if="p.status" class="text-xs text-fg-muted">{{ p.status }}</span>
          </span>
          <span class="font-semibold text-fg">{{ money(p.amount) }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const { sar } = useMoney();
const { payouts } = useGuidePayouts();

const money = (n: number | null) => (n == null ? "—" : sar(n));

/** The backend's own explanation, else the built-in one. */
const note = computed(() => payouts.value?.message || t("guide.earnings.withdraw_unavailable"));
</script>
