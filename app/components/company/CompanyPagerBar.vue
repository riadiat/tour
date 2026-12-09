<template>
  <!-- Range on the start edge, previous / next on the end. -->
  <div class="flex flex-wrap items-center justify-between gap-3">
    <p class="text-[13px] text-fg-muted">
      {{ t("company.common.showing", { from: pager.from, to: pager.to, total: pager.total }) }}
    </p>
    <div v-if="pager.hasPrev || pager.hasNext" class="flex items-center gap-2">
      <CompanyButton variant="outline" size="sm" :disabled="!pager.hasPrev" @click="pager.prev()">
        {{ t("company.common.prev") }}
      </CompanyButton>
      <CompanyButton variant="outline" size="sm" :disabled="!pager.hasNext" @click="pager.next()">
        {{ t("company.common.next") }}
      </CompanyButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CompanyPager } from "~/composables/useCompanyList";

defineProps<{ pager: CompanyPager }>();
const { t } = useI18n();
</script>
