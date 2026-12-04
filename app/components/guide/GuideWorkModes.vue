<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-xl font-bold text-primary-darkest text-start">
      {{ t("guide.work_modes_title") }}
    </h2>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <GuideWorkModeCard v-for="(mode, i) in modes" :key="i" :mode="mode" />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { GuideWorkMode } from "~/composables/useGuideDashboard";

defineProps<{ modes: GuideWorkMode[] }>();

const { t } = useI18n();
</script>
