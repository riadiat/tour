<template>
  <section class="flex flex-col gap-6" :aria-busy="pending || undefined">
    <!-- Header: heading + count on the start edge, edit-request on the end. -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-1.5 text-start">
        <h2 class="text-2xl font-bold text-fg sm:text-3xl">
          {{ t("plan.suggestions.heading") }}
        </h2>
        <p v-if="!pending && !error" class="max-w-xl text-sm text-fg-muted md:text-base" role="status">
          {{ t("plan.suggestions.found", { count: suggestions.length }, suggestions.length) }}
        </p>
      </div>

      <button
        type="button"
        class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-deep transition hover:text-primary-deep focus-visible:outline-none focus-visible:underline"
        @click="$emit('edit')"
      >
        <AppIcon :path="mdiPencilOutline" :size="16" />
        {{ t("plan.suggestions.edit") }}
      </button>
    </div>

    <PlanRequestSummary />

    <div v-if="pending" class="flex justify-center py-10">
      <AppSpinner />
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-start gap-3 rounded-surface bg-danger/10 px-4 py-3 text-sm font-semibold text-danger-deep"
      role="alert"
    >
      <span>{{ t("plan.suggestions.error") }}</span>
      <button type="button" class="underline" @click="refresh()">{{ t("plan.suggestions.retry") }}</button>
    </div>

    <!-- One column on mobile, two on small, three from lg. -->
    <div v-else-if="suggestions.length" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <PlanSuggestionCard
        v-for="item in suggestions"
        :key="item.id"
        :suggestion="item"
      />
    </div>

    <p v-else class="text-sm text-fg-muted md:text-base">{{ t("plan.suggestions.empty") }}</p>

    <!-- Always offered; carries the request over to /request. -->
    <PlanCustomRequest v-if="!pending" />
  </section>
</template>

<script setup lang="ts">
import { mdiPencilOutline } from "@mdi/js";

defineEmits<{ edit: [] }>();

const { t } = useI18n();
const { suggestions, pending, error, refresh } = usePlanSuggestions();
</script>
