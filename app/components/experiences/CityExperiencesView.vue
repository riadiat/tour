<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
      <!-- Breadcrumb -->
      <nav
        class="flex flex-wrap items-center gap-1.5 text-sm text-fg-muted"
        :aria-label="t('experiences.breadcrumb_all')"
      >
        <NuxtLink :to="localePath('/')" class="transition hover:text-primary">
          {{ t("nav.home") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="shrink-0 ltr:rotate-180" />
        <span>{{ t("cities.breadcrumb_cities") }}</span>
        <AppIcon :path="mdiChevronLeft" :size="16" class="shrink-0 ltr:rotate-180" />
        <NuxtLink
          :to="localePath(`/cities/${data.id}`)"
          class="transition hover:text-primary"
        >
          {{ data.name }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="shrink-0 ltr:rotate-180" />
        <span class="text-fg">{{ t("experiences.breadcrumb_all") }}</span>
      </nav>

      <!-- Header: title stack (start) + reset/view-all (end) -->
      <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="text-start">
          <h1 class="text-3xl font-bold leading-tight md:text-4xl">
            <span class="text-fg">{{ t("experiences.title_lead") }}</span>
            <span class="text-primary">
              {{ t("experiences.title_accent", { city: data.name }) }}</span>
          </h1>
          <p class="mt-2 max-w-2xl text-base text-fg-muted md:text-lg">
            {{ t("experiences.subtitle", { city: data.name }) }}
          </p>
        </div>

        <button
          v-if="isFiltered"
          type="button"
          class="inline-flex shrink-0 items-center gap-2 self-start rounded-control border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          @click="resetFilters"
        >
          {{ t("experiences.view_all") }}
        </button>
      </header>

      <!-- Type tabs -->
      <ExperienceTypeTabs
        v-model="selectedType"
        :types="data.types"
        :aria-label="t('experiences.title_lead')"
      />

      <!-- Domain chips (active = teal outline) -->
      <ul class="flex flex-wrap gap-2.5" role="tablist">
        <li v-for="d in data.domains" :key="d.key">
          <button
            type="button"
            role="tab"
            :aria-selected="d.key === selectedDomain"
            class="inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="
              d.key === selectedDomain
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary'
            "
            @click="selectedDomain = d.key"
          >
            {{ d.label }}
          </button>
        </li>
      </ul>

      <!-- Toolbar: date (start) + search with nearby (end) -->
      <div class="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-3 text-fg-muted transition hover:border-primary sm:w-56"
        >
          <AppIcon :path="mdiCalendarBlankOutline" :size="20" class="shrink-0 text-fg-subtle" />
          <span>{{ t("experiences.pick_date") }}</span>
        </button>

        <div
          class="flex flex-1 items-center gap-2 rounded-control border border-border bg-surface px-4 focus-within:border-primary focus-within:shadow-focus-teal"
        >
          <AppIcon :path="mdiMagnify" :size="20" class="shrink-0 text-fg-subtle" />
          <input
            v-model="search"
            type="search"
            :placeholder="t('experiences.search_placeholder')"
            class="w-full bg-transparent py-3 text-fg outline-none placeholder:text-fg-subtle"
          />
          <button
            type="button"
            class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-primary underline-offset-4 transition hover:underline"
          >
            <AppIcon :path="mdiMapMarkerOutline" :size="16" class="shrink-0" />
            {{ t("experiences.nearby") }}
          </button>
        </div>
      </div>

      <!-- Results count (start) + sort (end) -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-bold text-fg md:text-xl">
          {{ t("experiences.count", { count: filtered.length, city: data.name }) }}
        </h2>

        <label
          class="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm text-fg-muted"
        >
          <AppIcon :path="mdiSortVariant" :size="18" class="shrink-0" />
          <span>{{ t("experiences.sort_label") }}</span>
          <select v-model="sort" class="bg-transparent font-semibold text-fg outline-none">
            <option value="soonest">{{ t("experiences.sort.soonest") }}</option>
            <option value="top_rated">{{ t("experiences.sort.top_rated") }}</option>
            <option value="price_low">{{ t("experiences.sort.price_low") }}</option>
            <option value="price_high">{{ t("experiences.sort.price_high") }}</option>
          </select>
        </label>
      </div>

      <!-- Featured strip -->
      <section
        class="rounded-card bg-primary-darkest px-5 py-8 text-white md:px-10 md:py-10"
      >
        <div class="text-start">
          <h2 class="flex items-center gap-2 text-2xl font-bold md:text-3xl">
            <span aria-hidden="true">⭐</span>
            {{ t("experiences.featured.title") }}
          </h2>
          <p class="mt-2 text-base text-white/70">
            {{ t("experiences.featured.subtitle") }}
          </p>
        </div>

        <ul class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="f in data.featured" :key="f.id">
            <ExperienceFeaturedCard :item="f" />
          </li>
        </ul>
      </section>

      <!-- Grid -->
      <ul
        v-if="paged.length"
        class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <li v-for="item in paged" :key="item.id">
          <ExperienceCard :item="item" />
        </li>
      </ul>

      <p v-else class="py-10 text-center text-fg-muted">
        {{ t("experiences.empty") }}
      </p>

      <!-- Pagination (dots + carets) -->
      <nav
        v-if="totalPages > 1"
        class="flex items-center justify-center gap-4"
        :aria-label="t('experiences.breadcrumb_all')"
      >
        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-full border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === 1"
          :aria-label="t('experiences.sort_label')"
          @click="go(page - 1)"
        >
          <AppIcon :path="mdiChevronRight" :size="22" />
        </button>

        <div class="flex items-center gap-2.5">
          <button
            v-for="p in totalPages"
            :key="p"
            type="button"
            class="size-2.5 rounded-full transition"
            :class="p === page ? 'w-6 bg-primary' : 'bg-border hover:bg-primary/40'"
            :aria-current="p === page ? 'page' : undefined"
            :aria-label="String(p)"
            @click="go(p)"
          />
        </div>

        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-full border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === totalPages"
          :aria-label="t('experiences.sort_label')"
          @click="go(page + 1)"
        >
          <AppIcon :path="mdiChevronLeft" :size="22" />
        </button>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiCalendarBlankOutline,
  mdiMagnify,
  mdiMapMarkerOutline,
  mdiSortVariant,
} from "@mdi/js";
import type { CityExperiences } from "~/composables/useCityExperiences";

const props = defineProps<{ data: CityExperiences }>();
const { t } = useI18n();
const localePath = useLocalePath();

const PAGE_SIZE = 6;

const selectedType = ref("all");
const selectedDomain = ref("all");
const search = ref("");
const sort = ref<"soonest" | "top_rated" | "price_low" | "price_high">("soonest");
const page = ref(1);

const isFiltered = computed(
  () =>
    selectedType.value !== "all" ||
    selectedDomain.value !== "all" ||
    search.value.trim() !== ""
);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = props.data.items.filter((item) => {
    if (selectedType.value !== "all" && item.typeKey !== selectedType.value) return false;
    if (selectedDomain.value !== "all" && item.domainKey !== selectedDomain.value) return false;
    if (q && !item.title.toLowerCase().includes(q) && !item.host.name.toLowerCase().includes(q))
      return false;
    return true;
  });

  return [...list].sort((a, b) => {
    switch (sort.value) {
      case "top_rated":
        return b.rating - a.rating;
      case "price_low":
        return a.price - b.price;
      case "price_high":
        return b.price - a.price;
      case "soonest":
      default: {
        // Dated experiences first (by day), undated ones after.
        const da = a.date ? Number(a.date.day) : Infinity;
        const db = b.date ? Number(b.date.day) : Infinity;
        return da - db;
      }
    }
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));

const paged = computed(() =>
  filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
);

function go(next: number) {
  if (next < 1 || next > totalPages.value || next === page.value) return;
  page.value = next;
}

function resetFilters() {
  selectedType.value = "all";
  selectedDomain.value = "all";
  search.value = "";
}

// Any filter/sort change returns to the first page.
watch([selectedType, selectedDomain, search, sort], () => {
  page.value = 1;
});
</script>
