<template>
  <CompanyLinkCard :title="t('company.home.upcoming')" :link-label="t('company.home.calendar')" :link-to="to('/bookings')">
    <CompanyLoadState :pending="loading" :rows="3" row-class="h-[66px]" :empty="!items.length" :empty-text="t('company.home.no_upcoming')">
      <ul class="flex flex-col gap-3">
        <!-- Tour on the start edge, its date on the end. -->
        <li
          v-for="item in items"
          :key="item.id"
          class="flex items-center justify-between gap-3 rounded-[12px] bg-surface-muted px-3.5 py-3"
        >
          <div class="flex min-w-0 flex-col gap-0.5">
            <p class="truncate text-[15px] font-bold text-fg">{{ item.title }}</p>
            <p v-if="item.meta" class="text-[13px] text-fg-muted">{{ item.meta }}</p>
          </div>
          <span v-if="item.date" class="shrink-0 text-[13px] font-bold text-info">{{ item.date }}</span>
        </li>
      </ul>
    </CompanyLoadState>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { HomeUpcoming } from "~/composables/useCompanyHome";

defineProps<{ items: HomeUpcoming[]; loading?: boolean }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
