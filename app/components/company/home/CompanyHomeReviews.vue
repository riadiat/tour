<template>
  <CompanyLinkCard :title="t('company.home.reviews')" :link-label="t('company.home.all_reviews')" :link-to="to('/reviews')">
    <CompanyLoadState :pending="loading" :rows="2" row-class="h-[72px]" :empty="!items.length" :empty-text="t('company.reviews.empty')">
      <ul class="flex flex-col gap-3">
        <li v-for="item in items" :key="item.id" class="flex flex-col gap-1 rounded-[12px] bg-surface-muted px-3.5 py-3">
          <!-- Name on the start edge, stars on the end. -->
          <div class="flex items-center justify-between gap-3">
            <p class="text-sm font-bold text-fg">{{ item.name }}</p>
            <CompanyStars :value="item.rating" />
          </div>
          <p v-if="item.text" class="line-clamp-2 text-[13px] text-fg">{{ item.text }}</p>
        </li>
      </ul>
    </CompanyLoadState>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { HomeReview } from "~/composables/useCompanyHome";

defineProps<{ items: HomeReview[]; loading?: boolean }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
