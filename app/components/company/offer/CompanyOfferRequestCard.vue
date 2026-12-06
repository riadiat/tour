<template>
  <CompanySectionCard :title="t('company.offer.request_title')">
    <ul class="flex flex-col gap-2.5 text-[13px] text-fg">
      <li v-for="fact in facts" :key="fact.text" class="flex items-start gap-2">
        <AppIcon :path="fact.icon" :size="16" class="mt-0.5 shrink-0 text-primary-deep" />
        <span>{{ fact.text }}</span>
      </li>
    </ul>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import type { RequestFact } from "~/types/company";

// The customer's original request, kept in view while the offer is written.
defineProps<{ facts: RequestFact[] }>();
const { t } = useI18n();
</script>
