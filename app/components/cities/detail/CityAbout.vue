<template>
  <!-- Two columns: the intro prose leads on the start edge (right in RTL); the
       key-facts card trails on the end edge. Stacks on small screens. -->
  <section class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
    <div class="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
      <div class="flex flex-1 flex-col gap-4 text-start">
        <h2 class="text-2xl font-bold text-fg md:text-3xl lg:text-4xl">
          {{ t("cities.about.title", { city: name }) }}
        </h2>
        <p
          v-for="(p, i) in about.paragraphs"
          :key="i"
          class="text-base leading-loose text-fg-muted md:text-lg"
        >
          {{ p }}
        </p>
      </div>

      <dl class="flex w-full flex-col gap-3 lg:w-[420px] lg:shrink-0">
        <div
          v-for="(fact, i) in about.facts"
          :key="i"
          class="flex items-center justify-between gap-4 rounded-surface border border-border bg-surface px-4 py-3.5 text-start"
        >
          <dt class="shrink-0 text-sm text-fg-subtle">{{ fact.label }}</dt>
          <dd class="font-semibold text-fg">{{ fact.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CityDetail } from "~/composables/useCityDetail";

defineProps<{ about: CityDetail["about"]; name: string }>();
const { t } = useI18n();
</script>
