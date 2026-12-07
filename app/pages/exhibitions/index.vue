<template>
  <div class="bg-bg">
    <!-- Hero -->
    <section class="bg-primary/10" aria-labelledby="exhibitions-title">
      <div class="mx-auto flex max-w-container flex-col items-center gap-5 px-4 py-10 text-center md:px-8 md:py-16 lg:py-[72px]">
        <AppBreadcrumb
          class="self-start"
          :items="[{ label: t('exhibitions.breadcrumb_home'), to: '/' }, { label: t('exhibitions.title') }]"
        />
        <h1
          id="exhibitions-title"
          class="text-[28px] font-black leading-snug text-fg md:text-4xl lg:text-5xl lg:leading-normal"
        >
          {{ t("exhibitions.hero.title") }}
          <span class="text-accent">{{ t("exhibitions.hero.highlight") }}</span>
        </h1>
        <p class="max-w-3xl text-base leading-relaxed text-fg-muted md:text-lg lg:text-xl">
          {{ t("exhibitions.hero.body") }}
        </p>
        <a
          href="#exhibitions-all"
          class="inline-flex h-12 min-w-[150px] items-center justify-center rounded-control bg-primary px-7 font-bold text-white transition hover:bg-primary-deep"
        >
          {{ t("exhibitions.hero.browse") }}
        </a>
      </div>
    </section>

    <div class="mx-auto flex max-w-container flex-col gap-10 px-4 py-12 md:px-8 md:py-16 lg:py-20">
      <!-- Featured: the next upcoming exhibition (first page only). -->
      <ExhibitionFeatured v-if="featured" :exhibition="featured" />

      <section id="exhibitions-all" class="flex scroll-mt-24 flex-col gap-6" aria-labelledby="exhibitions-all-title">
        <header class="flex flex-col gap-2 text-start">
          <h2 id="exhibitions-all-title" class="text-2xl font-bold text-fg md:text-3xl lg:text-[40px] lg:leading-tight">
            {{ t("exhibitions.all.lead") }}
            <span class="text-primary-deep">{{ t("exhibitions.all.highlight") }}</span>
          </h2>
          <p class="max-w-3xl text-fg-muted md:text-lg">{{ t("exhibitions.all.subtitle") }}</p>
        </header>

        <!-- Loading -->
        <div
          v-if="pending && !items.length"
          class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          :aria-label="t('exhibitions.loading')"
        >
          <div v-for="n in 6" :key="n" class="flex flex-col gap-4 rounded-card bg-surface p-2 shadow-card">
            <div class="aspect-[3/2] animate-pulse rounded bg-surface-muted" />
            <div class="h-4 w-1/3 animate-pulse rounded bg-surface-muted" />
            <div class="h-5 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div class="h-4 w-full animate-pulse rounded bg-surface-muted" />
          </div>
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-12 text-center"
          role="alert"
        >
          <AppIcon :path="mdiAlertCircleOutline" :size="48" class="text-fg-subtle" />
          <p class="text-lg text-fg-muted">{{ t("exhibitions.error") }}</p>
          <button
            type="button"
            class="rounded-control bg-primary px-6 py-2.5 font-bold text-white transition hover:bg-primary-deep"
            @click="() => refresh()"
          >
            {{ t("exhibitions.retry") }}
          </button>
        </div>

        <!-- Results -->
        <template v-else-if="gridItems.length">
          <ul
            class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6"
            :class="{ 'opacity-60 transition-opacity': pending }"
          >
            <li v-for="item in gridItems" :key="item.id">
              <ExhibitionCard :exhibition="item" :to="`/exhibitions/${item.id}`" />
            </li>
          </ul>
          <ToursPagination v-model="page" :total-pages="totalPages" :disabled="pending" />
        </template>

        <!-- Empty (nothing at all, or only the featured one on this page) -->
        <div
          v-else-if="!featured"
          class="flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface px-6 py-14 text-center"
        >
          <AppIcon :path="mdiCalendarRemoveOutline" :size="48" class="text-fg-subtle" />
          <p class="text-fg-muted">{{ t("exhibitions.empty") }}</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiAlertCircleOutline, mdiCalendarRemoveOutline } from "@mdi/js";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

// Page lives in the URL so the listing is shareable and survives reload.
const page = computed({
  get: () => Math.max(1, Number(route.query.page) || 1),
  set: (value: number) =>
    router.push({ query: { ...route.query, page: value > 1 ? String(value) : undefined }, hash: "#exhibitions-all" }),
});

const { items, totalPages, pending, error, refresh } = useExhibitionsList(page);

// Feature the soonest upcoming exhibition on the first page and leave it out
// of the grid below so it isn't shown twice.
const featured = computed(() => {
  if (page.value !== 1) return null;
  const now = Date.now();
  return (
    items.value
      .filter((e) => e.startsAt && new Date(e.startsAt).getTime() > now)
      .sort((a, b) => new Date(a.startsAt!).getTime() - new Date(b.startsAt!).getTime())[0] ?? null
  );
});
const gridItems = computed(() => items.value.filter((e) => e.id !== featured.value?.id));

useSeoMeta({
  title: () => t("exhibitions.seo_title"),
  description: () => t("exhibitions.seo_description"),
  ogTitle: () => t("exhibitions.seo_title"),
  ogDescription: () => t("exhibitions.seo_description"),
});
</script>
