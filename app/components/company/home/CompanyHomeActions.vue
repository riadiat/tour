<template>
  <CompanyLinkCard :title="t('company.home.actions.title')" :link-label="t('company.home.actions.all')" :link-to="to('/bookings')">
    <CompanyLoadState :pending="loading" :rows="3" row-class="h-[66px]" :empty="!items.length" :empty-text="t('company.home.actions.empty')">
      <ul class="flex flex-col gap-3">
        <!-- Booking details on the start edge, its action button on the end. -->
        <li
          v-for="item in items"
          :key="item.code"
          class="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border px-4 py-3"
        >
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-[15px] font-bold text-fg">{{ item.title }}</p>
              <CompanyStatusBadge :label="item.status.label" :tone="item.status.tone" />
            </div>
            <p class="text-[13px] text-fg-muted">{{ item.note }}</p>
          </div>
          <CompanyButton variant="outline" :to="to(`/bookings/${item.code}`)">
            {{ t(`company.home.actions.cta.${item.kind}`) }}
          </CompanyButton>
        </li>
      </ul>
    </CompanyLoadState>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { HomeAction } from "~/composables/useCompanyHome";

defineProps<{ items: HomeAction[]; loading?: boolean }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
