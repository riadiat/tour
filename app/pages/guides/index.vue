<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-8 px-4 py-8 md:px-8 md:py-12">
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="text-start">
          <h1 class="text-3xl font-bold text-fg md:text-4xl">{{ t("guides.list.title") }}</h1>
          <p class="mt-2 max-w-2xl text-fg-muted md:text-lg">{{ t("guides.list.subtitle") }}</p>
        </div>

        <!-- Search by name (GET tours/guides?search=). Submitted, not live, so
             each keystroke doesn't fire a request. -->
        <form class="flex w-full gap-2 md:w-[360px]" role="search" @submit.prevent="applySearch">
          <label class="relative block flex-1">
            <span class="sr-only">{{ t("guides.list.search_placeholder") }}</span>
            <AppIcon
              :path="mdiMagnify"
              :size="18"
              class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-muted"
            />
            <input
              v-model="searchInput"
              type="search"
              :placeholder="t('guides.list.search_placeholder')"
              class="w-full rounded-control border border-border bg-surface py-2.5 pe-3.5 ps-10 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
            />
          </label>
          <button
            type="submit"
            class="rounded-control bg-primary-fill px-5 text-sm font-bold text-white transition hover:bg-primary-fill-hover"
          >
            {{ t("guides.list.search") }}
          </button>
        </form>
      </header>

      <!-- Loading -->
      <div
        v-if="pending && !guides.length"
        class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        aria-busy="true"
        :aria-label="t('guides.list.loading')"
      >
        <div v-for="n in 8" :key="n" class="h-[260px] animate-pulse rounded-surface bg-surface-muted" />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="flex flex-col items-center gap-4 py-12 text-center" role="alert">
        <p class="text-lg text-fg-muted">{{ t("guides.list.error") }}</p>
        <button
          type="button"
          class="rounded-full bg-primary-fill px-6 py-2.5 font-bold text-white transition hover:opacity-90"
          @click="() => refresh()"
        >
          {{ t("legal.common.retry") }}
        </button>
      </div>

      <!-- Results -->
      <template v-else-if="guides.length">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" :class="{ 'opacity-60': pending }">
          <GuideCard v-for="guide in guides" :key="guide.id" :guide="guide" :to="`/guides/${guide.id}`" />
        </div>
        <ToursPagination v-model="page" :total-pages="lastPage" :disabled="pending" />
      </template>

      <!-- Empty -->
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ t("guides.list.empty") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";
import type { Paginated, TourGuide } from "~/types";

/** One row of GET tours/guides (checked against the live API). */
interface ApiGuideListItem {
  id: number;
  name: string;
  title: string | null;
  city: string | null;
  photo: string | null;
  rating: number | null;
  reviews_count: number | null;
}

const PER_PAGE = 12;

const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const api = useApi();

// Page and search live in the URL so results are shareable and survive reload.
const page = computed({
  get: () => Math.max(1, Number(route.query.page) || 1),
  set: (value: number) => router.push({ query: { ...route.query, page: value > 1 ? String(value) : undefined } }),
});
const search = computed(() => (typeof route.query.search === "string" ? route.query.search : ""));
const searchInput = ref(search.value);
watch(search, (value) => (searchInput.value = value));

function applySearch() {
  const q = searchInput.value.trim();
  router.push({ query: { ...route.query, search: q || undefined, page: undefined } });
}

const { data, pending, error, refresh } = await useAsyncData(
  () => `guides-${locale.value}-${page.value}-${search.value}`,
  () =>
    api<Paginated<ApiGuideListItem>>("tours/guides", {
      params: { page: page.value, per_page: PER_PAGE, search: search.value || undefined },
    }),
  { watch: [page, search, locale] }
);

const guides = computed<TourGuide[]>(() =>
  (data.value?.data ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    role: g.title || t(guideRoleKey(g as { is_female?: unknown; gender?: unknown })),
    city: g.city ?? "",
    image: g.photo || "",
    rating: g.rating ?? null,
    reviewsCount: g.reviews_count ?? 0,
  }))
);
const lastPage = computed(() => data.value?.meta?.last_page ?? 1);

usePageSeo({
  title: () => t("guides.list.seo_title"),
  description: () => t("guides.list.subtitle"),
});
</script>
