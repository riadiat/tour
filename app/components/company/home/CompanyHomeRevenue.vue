<template>
  <CompanyLinkCard :title="t('company.home.revenue')" :link-label="t('company.nav.reports')" :link-to="to('/reports')">
    <CompanyLoadState :pending="loading" :rows="1" row-class="h-[220px]" :empty="!bars.length" :empty-text="t('company.home.no_revenue')">
      <!-- Oldest month on the start edge, the current one (highlighted) on the end. -->
      <ol class="flex items-end justify-center gap-4 px-2 pt-2 sm:gap-7 sm:px-4" :aria-label="t('company.home.revenue')">
        <li v-for="(bar, i) in bars" :key="bar.key" class="flex flex-col items-center gap-1.5">
          <span class="text-xs font-semibold text-fg-muted">{{ bar.short }}</span>
          <span
            class="block w-8 rounded-lg sm:w-11"
            :class="i === bars.length - 1 ? 'bg-primary' : 'bg-primary/30'"
            :style="{ height: `${height(bar.value)}px` }"
          />
          <span class="text-xs text-fg-muted">{{ bar.label }}</span>
        </li>
      </ol>
    </CompanyLoadState>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { HomeBar } from "~/composables/useCompanyHome";

const props = defineProps<{ bars: HomeBar[]; loading?: boolean }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();

/** The tallest month is 172px (as drawn); empty months keep a sliver. */
const max = computed(() => Math.max(1, ...props.bars.map((b) => b.value)));
const height = (v: number) => Math.max(4, Math.round((v / max.value) * 172));
</script>
