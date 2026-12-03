<template>
  <section class="flex flex-col gap-6">
    <!-- Header: heading + count on the start edge, edit-request on the end. -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-1.5 text-start">
        <h2 class="text-2xl font-bold text-fg sm:text-3xl">
          {{ t("plan.suggestions.heading") }}
        </h2>
        <p class="max-w-xl text-sm text-fg-muted md:text-base">
          {{ t("plan.suggestions.found", { count: suggestions.length }) }}
        </p>
      </div>

      <button
        type="button"
        class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-deep transition hover:text-primary focus-visible:outline-none focus-visible:underline"
        @click="$emit('edit')"
      >
        <AppIcon :path="mdiPencilOutline" :size="16" />
        {{ t("plan.suggestions.edit") }}
      </button>
    </div>

    <PlanRequestSummary />

    <!-- One column on mobile, two on small, three from lg. -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <PlanSuggestionCard
        v-for="item in suggestions"
        :key="item.id"
        :suggestion="item"
      />
    </div>

    <PlanCustomRequest @custom="$emit('custom')" />
  </section>
</template>

<script setup lang="ts">
import { mdiPencilOutline } from "@mdi/js";

defineEmits<{ edit: []; custom: [] }>();

const { t } = useI18n();
const { suggestions } = usePlanner();
</script>
