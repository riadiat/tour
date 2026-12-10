<template>
  <CompanySectionCard
    id="program"
    :index="2"
    :title="t('company.listing.tour.steps.program')"
    :subtitle="t('company.listing.tour.program_hint')"
    class="scroll-mt-28"
  >
    <ol class="flex flex-col gap-2.5">
      <li
        v-for="stop in stops"
        :key="stop.id"
        class="flex items-center gap-3 rounded-xl bg-surface-muted px-4 py-3"
      >
        <span class="w-16 shrink-0 text-xs text-fg-muted">{{ stop.time }}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-bold text-fg">{{ stop.name }}</span>
        <CompanyStatusBadge :label="stop.tag" :tone="stop.platform ? 'info' : 'teal'" class="max-sm:hidden" />
        <AppIcon :path="mdiDragVertical" :size="18" class="shrink-0 cursor-grab text-fg-subtle" />
      </li>
    </ol>

    <div class="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-xl border border-dashed border-primary/60 px-4 py-3 text-sm font-semibold">
      <button type="button" class="text-primary-deep hover:underline">+ {{ t("company.listing.tour.add_place") }}</button>
      <button type="button" class="text-info-deep hover:underline">+ {{ t("company.listing.tour.add_platform_service") }}</button>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiDragVertical } from "@mdi/js";
import type { ProgramStop } from "~/types/company";

// Ordered stops of the tour day; places come from the cities explorer.
defineProps<{ stops: ProgramStop[] }>();
const { t } = useI18n();
</script>
