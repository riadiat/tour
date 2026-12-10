<template>
  <!-- "Become a partner" banner. Copy sits on the start side (right in RTL) and
       the button on the end side; on small screens they stack, button first
       aligned to the start. -->
  <div
    class="flex flex-col items-start gap-4 rounded-panel bg-primary/10 px-5 py-5 sm:px-7 md:flex-row md:items-center md:justify-between md:py-[22px]"
  >
    <div class="flex flex-col gap-1 text-start">
      <p class="text-lg font-extrabold text-fg sm:text-xl">
        {{ t("home.partners.cta.title") }}
      </p>
      <p class="text-sm text-fg-muted sm:text-ui">
        {{ t("home.partners.cta.subtitle") }}
      </p>
    </div>

    <NuxtLink
      :to="localePath('/partner')"
      class="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary-fill px-6 py-3 text-base font-extrabold text-white shadow-card transition duration-300 ease-state hover:-translate-y-0.5 hover:bg-primary-fill-hover hover:shadow-card-hover active:translate-y-0 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      {{ t("home.partners.cta.button") }}
      <AppIcon :path="mdiArrowLeft" :size="18" class="ltr:rotate-180" />
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();
</script>
