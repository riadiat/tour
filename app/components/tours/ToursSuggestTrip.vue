<template>
  <!-- "Didn't find your tour?" banner under the results: copy on the start
       edge, CTA on the end edge; stacks on mobile. -->
  <section
    class="flex flex-col gap-4 rounded-panel border border-primary/20 bg-primary/10 px-6 py-6 text-start sm:flex-row sm:items-center sm:justify-between md:px-8 md:py-7"
  >
    <div class="flex flex-col gap-1.5">
      <h2 class="text-[22px] font-bold text-primary-darkest dark:text-fg">{{ t("tours.suggest.title") }}</h2>
      <p class="text-ui text-fg-muted">{{ t("tours.suggest.body") }}</p>
    </div>
    <NuxtLink
      :to="localePath('/request')"
      class="inline-flex w-fit shrink-0 items-center rounded-xl bg-primary-fill px-6 py-3 text-base font-bold text-white transition hover:bg-primary-fill-hover"
    >
      {{ t("tours.suggest.cta") }}
    </NuxtLink>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
</script>
