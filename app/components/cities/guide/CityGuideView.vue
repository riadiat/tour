<template>
  <div class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-6 md:px-8 md:py-8">
      <!-- Two-column grid: the sales content leads on the start edge (right in
           RTL), the purchase card trails on the end edge and sticks while the
           content scrolls. On mobile the grid collapses to one column in source
           order — header, purchase card, then the rest — so the price/CTA sit
           high without burying the heading. -->
      <div
        class="grid gap-x-10 gap-y-8 lg:grid-cols-[1fr_380px] lg:items-start"
      >
        <!-- Header (start column, top) -->
        <header class="flex flex-col gap-2 text-start lg:col-start-1 lg:row-start-1">
          <nav
            class="flex flex-wrap items-center gap-1.5 text-sm text-fg-subtle"
            :aria-label="t('cities.guide.breadcrumb')"
          >
            <NuxtLink :to="localePath('/')" class="transition hover:text-primary">
              {{ t("nav.home") }}
            </NuxtLink>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <span>{{ t("cities.breadcrumb_cities") }}</span>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <NuxtLink
              :to="localePath(`/cities/${guide.id}`)"
              class="transition hover:text-primary"
            >
              {{ guide.name }}
            </NuxtLink>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <span class="text-fg">{{ t("cities.guide.breadcrumb") }}</span>
          </nav>

          <h1 class="mt-1 text-3xl font-bold leading-tight text-fg md:text-5xl">
            {{ t("cities.guide.title", { city: guide.name }) }}
          </h1>

          <p class="max-w-2xl text-base leading-relaxed text-fg-muted md:text-lg">
            {{ t("cities.guide.subtitle") }}
          </p>

          <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span class="font-semibold text-warning">
              {{ t("cities.guide.rating", { rating: guide.rating, count: guide.buyers }) }}
            </span>
            <span class="text-fg-muted">{{ t("cities.guide.rating_note") }}</span>
          </div>
        </header>

        <!-- Purchase card (end column, spans both rows, sticky) -->
        <aside
          class="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24"
        >
          <div
            class="flex flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-6"
          >
            <!-- Cover -->
            <div
              class="flex h-[200px] flex-col justify-between rounded-[14px] bg-primary-darkest p-5 text-end"
            >
              <h2 class="text-[26px] font-bold leading-snug text-white">
                {{ t("cities.guide.title", { city: guide.name }) }}
              </h2>
              <p class="text-[13px] text-primary">
                {{ t("cities.guide.cover_meta", { year: guide.year, pages: guide.pages }) }}
              </p>
            </div>

            <!-- Price row -->
            <div class="flex items-center justify-between">
              <span class="text-[13px] text-fg-muted">{{ t("cities.guide.format") }}</span>
              <span class="text-[28px] font-bold text-fg">
                {{ t("cities.guide.price", { price: guide.price }) }}
              </span>
            </div>

            <!-- Checklist -->
            <ul class="flex flex-col gap-2 text-end">
              <li
                v-for="(item, i) in checklist"
                :key="i"
                class="flex items-center justify-end gap-2 text-sm text-primary"
              >
                <span>{{ item }}</span>
                <AppIcon :path="mdiCheck" :size="16" class="shrink-0" />
              </li>
            </ul>

            <!-- CTAs -->
            <NuxtLink
              :to="localePath(`/cities/${guide.id}/guide/success`)"
              class="mt-1 inline-flex w-full items-center justify-center rounded-control bg-accent px-6 py-3.5 text-base font-bold text-white transition hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {{ t("cities.guide.buy") }}
            </NuxtLink>
            <button
              type="button"
              class="inline-flex w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-6 py-3.5 text-base font-bold text-fg transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <span>{{ t("cities.guide.gift") }}</span>
              <span aria-hidden="true">🎁</span>
            </button>

            <p class="text-center text-xs text-fg-subtle">
              {{ t("cities.guide.payment") }}
            </p>
          </div>
        </aside>

        <!-- Content (start column, below header) -->
        <div class="flex flex-col gap-7 lg:col-start-1 lg:row-start-2">
          <!-- What's inside -->
          <section
            class="flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
            aria-labelledby="guide-contents-title"
          >
            <h2 id="guide-contents-title" class="text-xl font-bold text-fg md:text-2xl">
              {{ t("cities.guide.contents_title") }}
            </h2>

            <ol class="flex flex-col gap-3">
              <li
                v-for="(item, i) in guide.contents"
                :key="i"
                class="flex items-start gap-3.5"
              >
                <span
                  class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[15px] font-bold text-primary"
                >
                  {{ i + 1 }}
                </span>
                <div class="min-w-0 text-start">
                  <h3 class="font-bold text-fg">{{ item.title }}</h3>
                  <p class="text-sm leading-relaxed text-fg-muted">{{ item.desc }}</p>
                </div>
              </li>
            </ol>
          </section>

          <!-- Free preview -->
          <section class="flex flex-col gap-3" aria-labelledby="guide-preview-title">
            <h2 id="guide-preview-title" class="text-xl font-bold text-fg md:text-2xl">
              {{ t("cities.guide.preview_title") }}
            </h2>

            <ul class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <li
                v-for="(label, i) in guide.preview"
                :key="i"
                class="relative h-[260px] overflow-hidden rounded-xl border border-border bg-surface p-4"
              >
                <span class="text-sm font-semibold text-fg-muted">{{ label }}</span>
                <!-- Faint "page" lines, decorative -->
                <div
                  aria-hidden="true"
                  class="absolute inset-x-4 bottom-4 top-12 flex flex-col gap-2.5"
                >
                  <span
                    v-for="n in 7"
                    :key="n"
                    class="h-2 rounded-full bg-border"
                    :class="n % 3 === 0 ? 'w-1/2' : 'w-full'"
                  />
                </div>
              </li>
            </ul>

            <button
              type="button"
              class="inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-primary transition hover:text-primary-deep"
            >
              <span>{{ t("cities.guide.preview_cta") }}</span>
              <AppIcon :path="mdiArrowLeft" :size="18" class="shrink-0 ltr:rotate-180" />
            </button>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiCheck, mdiArrowLeft } from "@mdi/js";
import type { CityGuide } from "~/composables/useCityGuide";

const props = defineProps<{ guide: CityGuide }>();
const { t } = useI18n();
const localePath = useLocalePath();

// The checklist is reusable chrome; the last line interpolates this city's name
// and discount so it reads "10% off Riyadh tours" without extra data.
const checklist = computed(() => [
  t("cities.guide.checklist.instant"),
  t("cities.guide.checklist.updates"),
  t("cities.guide.checklist.offline"),
  t("cities.guide.checklist.discount", {
    percent: props.guide.discountPercent,
    city: props.guide.name,
  }),
]);
</script>
