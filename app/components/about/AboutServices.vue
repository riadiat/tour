<template>
  <section
    class="overflow-hidden bg-surface-muted py-16 md:py-24"
    aria-labelledby="about-services-title"
  >
    <div class="mx-auto max-w-container px-4 md:px-8 lg:px-12">
      <header class="mb-12 text-center md:mb-16">
        <h2 id="about-services-title" class="text-3xl font-bold text-fg md:text-5xl">
          {{ t("about.services.title") }}
        </h2>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-fg-muted">{{ t("about.services.lede") }}</p>
      </header>

      <div class="grid gap-6 sm:grid-cols-2">
        <NuxtLink
          v-for="service in services"
          :key="service.key"
          :to="localePath(service.to)"
          class="group relative isolate flex aspect-[3/2] items-center overflow-hidden rounded-3xl text-white shadow-card transition hover:-translate-y-1.5 hover:shadow-card-hover sm:aspect-[596/320]"
          :aria-label="t(`about.services.items.${service.key}.title`)"
        >
          <!-- Gradient tint (per-card) -->
          <span
            class="absolute inset-0 -z-10 bg-gradient-to-br transition group-hover:opacity-95"
            :class="service.tint"
            aria-hidden="true"
          />

          <div class="flex h-full w-full flex-col justify-center p-8 text-start">
            <div class="flex items-center gap-3.5">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 transition group-hover:-rotate-3 group-hover:scale-105">
                <AppIcon :path="service.icon" :size="22" />
              </span>
              <h3 class="text-2xl font-bold md:text-3xl">
                {{ t(`about.services.items.${service.key}.title`) }}
              </h3>
            </div>

            <p class="mt-4 max-w-md text-lg leading-7 text-white/90">
              {{ t(`about.services.items.${service.key}.desc`) }}
            </p>

            <span class="mt-5 inline-flex items-center gap-2 self-start rounded-2xl bg-white/20 px-5 py-3 font-bold backdrop-blur transition group-hover:bg-white/30">
              {{ t("about.services.cta") }}
              <AppIcon :path="mdiArrowLeft" :size="16" class="transition group-hover:-translate-x-1 ltr:rotate-180 ltr:group-hover:translate-x-1" />
            </span>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  mdiCompassOutline,
  mdiMapMarkerRadius,
  mdiAccountTieOutline,
  mdiCameraOutline,
  mdiArrowLeft,
} from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

// Structure (key/icon/route/tint) in code; copy is localized from
// `about.services.items.*`.
const services = [
  { key: "tours", icon: mdiCompassOutline, to: "/tours", tint: "from-primary/85 to-info/85" },
  { key: "destinations", icon: mdiMapMarkerRadius, to: "/destinations", tint: "from-info/85 to-primary-deep/85" },
  { key: "guides", icon: mdiAccountTieOutline, to: "/guides", tint: "from-accent/85 to-danger/85" },
  { key: "experiences", icon: mdiCameraOutline, to: "/experiences", tint: "from-warning/80 to-accent/85" },
];
</script>
