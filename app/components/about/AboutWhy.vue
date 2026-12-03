<template>
  <section
    class="relative isolate overflow-hidden bg-surface py-16 md:py-24"
    aria-labelledby="about-why-title"
  >
    <span class="pointer-events-none absolute -top-10 end-[-120px] -z-10 h-96 w-96 rounded-full bg-primary/10 blur-[64px]" aria-hidden="true" />
    <span class="pointer-events-none absolute top-56 start-[-120px] -z-10 h-96 w-96 rounded-full bg-info/10 blur-[64px]" aria-hidden="true" />

    <div class="mx-auto max-w-container px-4 md:px-8 lg:px-12">
      <header class="mb-12 text-center md:mb-16">
        <h2 id="about-why-title" class="text-3xl font-bold text-fg md:text-5xl">
          {{ t("about.why.title") }}
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-fg-muted">{{ t("about.why.lede") }}</p>
      </header>

      <div class="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        <article
          v-for="item in features"
          :key="item.key"
          class="group h-full rounded-3xl border border-border bg-surface p-8 text-center shadow-card transition hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-card-hover md:text-start"
        >
          <div
            class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary-deep transition group-hover:-rotate-3 group-hover:scale-105 md:mx-0"
          >
            <AppIcon :path="item.icon" :size="28" />
          </div>
          <h3 class="mb-3 text-2xl font-bold text-fg">
            {{ t(`about.why.items.${item.key}.title`) }}
          </h3>
          <p class="text-lg leading-7 text-fg-muted">
            {{ t(`about.why.items.${item.key}.body`) }}
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  mdiShieldCheckOutline,
  mdiViewGridPlusOutline,
  mdiMapSearchOutline,
} from "@mdi/js";

const { t } = useI18n();

// Structure (key/icon) in code; the copy is localized from `about.why.items.*`.
const features = [
  { key: "trusted", icon: mdiShieldCheckOutline },
  { key: "allinone", icon: mdiViewGridPlusOutline },
  { key: "local", icon: mdiMapSearchOutline },
];
</script>
