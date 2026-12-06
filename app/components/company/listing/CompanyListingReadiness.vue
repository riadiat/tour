<template>
  <div class="flex flex-col gap-4">
    <CompanySectionCard :title="t('company.listing.readiness.title', { kind: kindLabel })">
      <CompanyProgressBar :value="percent" tone="primary" />
      <p class="mt-2 text-xs font-semibold text-primary-deep">
        {{ t("company.listing.readiness.percent", { value: percent }) }}
      </p>

      <ul class="mt-4 flex flex-col gap-2.5 text-[13px]">
        <li v-for="item in items" :key="item.key" class="flex items-center gap-2">
          <AppIcon
            :path="item.done ? mdiCheck : mdiCircleOutline"
            :size="15"
            :class="item.done ? 'text-primary-deep' : 'text-fg-subtle'"
          />
          <span :class="item.done ? 'text-primary-deep' : 'text-fg-muted'">{{ item.label }}</span>
        </li>
      </ul>
    </CompanySectionCard>

    <CompanyNotice tone="warning">{{ t("company.listing.readiness.note", { kind: kindLabel }) }}</CompanyNotice>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiCircleOutline } from "@mdi/js";
import type { ReadinessItem } from "~/types/company";

// Publish checklist + review-time note in the listing screen's side column.
const props = defineProps<{ items: ReadinessItem[]; kindLabel: string }>();

const { t } = useI18n();

const percent = computed(() =>
  props.items.length ? Math.round((props.items.filter((i) => i.done).length / props.items.length) * 100) : 0
);
</script>
