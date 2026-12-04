<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <h2 class="text-xl font-bold text-fg md:text-2xl">
      {{ t("guides.detail.about_title", { name: guide.firstName }) }}
    </h2>

    <p class="mt-3 leading-relaxed text-fg-muted">{{ guide.about }}</p>

    <!-- Specialty chips flow from the start edge (right in RTL) by default. -->
    <ul class="mt-4 flex flex-wrap gap-2">
      <li
        v-for="(tag, i) in guide.specialties"
        :key="i"
        class="rounded-surface bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary-deep"
      >
        {{ tag }}
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { GuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();
</script>
