<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <h2 class="text-xl font-bold text-fg md:text-2xl">
      {{ t("guides.detail.about_title", { name: firstName }) }}
    </h2>

    <p v-if="guide.about" class="mt-3 leading-relaxed text-fg-muted">{{ guide.about }}</p>

    <!-- Specialty chips flow from the start edge (right in RTL) by default. -->
    <ul v-if="guide.specialties.length" class="mt-4 flex flex-wrap gap-2">
      <li
        v-for="tag in guide.specialties"
        :key="tag.value"
        class="rounded-surface bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary-deep"
      >
        {{ tag.label }}
      </li>
    </ul>

    <dl v-if="guide.languages.length || guide.coverage_cities.length" class="mt-4 flex flex-col gap-1.5 text-sm">
      <div v-if="guide.languages.length" class="flex flex-wrap gap-1.5">
        <dt class="font-bold text-fg">{{ t("guides.detail.languages") }}:</dt>
        <dd class="text-fg-muted">{{ guide.languages.join("، ") }}</dd>
      </div>
      <div v-if="guide.coverage_cities.length" class="flex flex-wrap gap-1.5">
        <dt class="font-bold text-fg">{{ t("guides.detail.cities") }}:</dt>
        <dd class="text-fg-muted">{{ guide.coverage_cities.join("، ") }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import type { ApiGuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: ApiGuideProfile; firstName: string }>();

const { t } = useI18n();
</script>
