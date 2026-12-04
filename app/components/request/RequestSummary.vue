<template>
  <div class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 sm:p-6">
    <h2 class="text-lg font-bold text-fg sm:text-xl">{{ t("request.summary.title") }}</h2>

    <!-- Request echo: label leads (start/right), value trails (end/left). -->
    <dl class="mt-5 flex flex-col gap-3 text-sm">
      <div
        v-for="row in summaryRows"
        :key="row.key"
        class="flex items-start justify-between gap-4"
      >
        <dt class="shrink-0 text-fg-muted">{{ row.label }}</dt>
        <dd class="text-end font-semibold text-fg">{{ row.value }}</dd>
      </div>
    </dl>

    <hr class="my-5 border-border" />

    <!-- Reassurance checklist: check leads each line on the start edge. -->
    <ul class="flex flex-col gap-2.5 rounded-surface bg-primary/5 p-4">
      <li
        v-for="(benefit, i) in benefits"
        :key="i"
        class="flex items-start gap-2 text-sm text-fg"
      >
        <AppIcon :path="mdiCheck" :size="16" class="mt-0.5 shrink-0 text-primary-deep" />
        <span>{{ benefit }}</span>
      </li>
    </ul>

    <button
      type="button"
      class="mt-5 w-full rounded-control bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      @click="submit"
    >
      {{ t("request.summary.cta") }}
    </button>

    <p class="mt-3 text-center text-xs leading-relaxed text-fg-muted">
      {{ t("request.summary.note") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const { t } = useI18n();
const { summaryRows, benefits, submit } = useTripRequest();
</script>
