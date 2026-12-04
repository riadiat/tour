<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-8 md:px-8 md:py-12">
      <!-- Breadcrumb: home leads on the start edge (right in RTL). -->
      <nav class="flex items-center gap-1.5 text-sm text-fg-muted" :aria-label="t('request.breadcrumb')">
        <NuxtLink :to="localePath('/')" class="transition hover:text-fg">
          {{ t("nav.home") }}
        </NuxtLink>
        <span class="text-fg-subtle">›</span>
        <span class="font-semibold text-fg">{{ t("request.breadcrumb") }}</span>
      </nav>

      <RequestHero />
      <RequestStepper />

      <!-- Form (main, start/right in RTL) alongside the live summary (end/left,
           sticky on large screens). Stacks on mobile: form, then summary. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div class="min-w-0 flex-1">
          <RequestForm />
        </div>

        <aside class="w-full lg:sticky lg:top-24 lg:w-[360px] lg:shrink-0">
          <RequestSummary />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition point for the "Request your trip" page. All state lives in
// useTripRequest() (shared via useState), so this view only wires the sections
// and the summary together.
const { t } = useI18n();
const localePath = useLocalePath();
</script>
