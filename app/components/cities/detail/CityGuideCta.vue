<template>
  <section class="mx-auto max-w-container px-4 pb-12 md:px-8 md:pb-16">
    <!-- Deep-teal banner. Pitch leads on the start edge; the purchase CTA trails
         on the end edge via `justify-between`. Stacks on small screens. -->
    <div
      class="flex flex-col gap-8 rounded-card bg-primary-darkest p-7 text-start md:p-10 lg:flex-row lg:items-center lg:justify-between"
    >
      <div class="flex flex-col gap-4">
        <p class="text-sm font-semibold text-primary-light">
          {{ t("cities.guide_cta.eyebrow") }}
        </p>
        <h2 class="text-2xl font-bold text-white md:text-3xl">
          {{ t("cities.guide_cta.title", { city: name }) }}
        </h2>
        <ul class="flex flex-col gap-2.5">
          <li
            v-for="(benefit, i) in benefits"
            :key="i"
            class="flex items-center gap-2.5 text-white/90"
          >
            <AppIcon :path="mdiCheck" :size="18" class="shrink-0 text-primary-light" />
            <span>{{ benefit }}</span>
          </li>
        </ul>
      </div>

      <div class="flex shrink-0 flex-col items-start gap-3 lg:items-center">
        <button
          type="button"
          class="inline-flex items-center rounded-control bg-primary-fill px-7 py-3.5 text-base font-bold text-white shadow-card transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-darkest"
          @click="emit('buy')"
        >
          {{ t("cities.guide_cta.button", { price }) }}
        </button>
        <p class="max-w-[220px] text-sm text-white/70 lg:text-center">
          {{ t("cities.guide_cta.caption") }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{ benefits: string[]; price: number; name: string }>();
const emit = defineEmits<{ buy: [] }>();
const { t } = useI18n();
</script>
