<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ title }}</h2>

    <ul class="flex flex-col gap-4">
      <li v-for="s in sources" :key="s.type" class="flex flex-col gap-1.5">
        <!-- Source name on the start; amount and share on the end. -->
        <div class="flex items-center justify-between gap-3 text-meta">
          <span class="text-fg">{{ t(`guide.earnings.source.${s.type}`) }}</span>
          <span class="font-semibold text-fg">{{ sar(s.amount) }} · {{ s.share }}%</span>
        </div>
        <CompanyProgressBar :value="s.share" :tone="TONES[s.type]" muted />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { EarningSource } from "~/composables/useGuideEarnings";

defineProps<{ title: string; sources: EarningSource[] }>();

const { t } = useI18n();
const { sar } = useMoney();

const TONES = { own: "primary", assignment: "info", private: "warning" } as const;
</script>
