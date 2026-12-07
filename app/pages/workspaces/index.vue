<template>
  <div class="bg-bg">
    <!-- Criteria band: breadcrumb, heading, category tabs + sub-category chips -->
    <section class="border-b border-border bg-surface">
      <div class="mx-auto flex max-w-container flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
        <AppBreadcrumb
          :items="[{ label: t('workspaces.breadcrumb_home'), to: '/' }, { label: t('workspaces.title') }]"
        />
        <div class="flex flex-col gap-2 text-start">
          <h1 class="text-[22px] font-bold leading-snug text-fg md:text-[26px] lg:text-[32px]">
            {{ activeCategory?.title ? t("workspaces.heading_for", { category: activeCategory.title }) : t("workspaces.heading") }}
          </h1>
          <p class="text-fg-muted">{{ t("workspaces.subtitle") }}</p>
        </div>

        <!-- Segmented category control -->
        <div
          v-if="categories.length"
          class="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0"
        >
          <div
            role="tablist"
            :aria-label="t('workspaces.categories')"
            class="inline-flex gap-1 rounded-xl border border-border bg-bg p-1"
          >
            <button
              v-for="tab in tabs"
              :key="tab.id ?? 'all'"
              type="button"
              role="tab"
              :aria-selected="query.category === tab.id"
              class="whitespace-nowrap rounded-control px-5 py-2 text-[15px] font-bold transition"
              :class="
                query.category === tab.id
                  ? 'bg-surface text-primary-deep shadow-card'
                  : 'text-fg-muted hover:text-fg'
              "
              @click="update({ category: tab.id, sub: undefined })"
            >
              {{ tab.title }}
            </button>
          </div>
        </div>

        <!-- Sub-categories of the active tab -->
        <div v-if="activeCategory?.children.length" class="flex flex-wrap gap-2">
          <button
            v-for="chip in [{ id: undefined, title: t('workspaces.all_types') }, ...activeCategory.children]"
            :key="chip.id ?? 'all'"
            type="button"
            class="rounded-full border px-4 py-1.5 text-sm font-bold transition"
            :class="
              query.sub === chip.id
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-surface text-fg-muted hover:border-primary hover:text-primary-deep'
            "
            :aria-pressed="query.sub === chip.id"
            @click="update({ sub: chip.id })"
          >
            {{ chip.title }}
          </button>
        </div>
      </div>
    </section>

    <div
      id="workspaces-results"
      class="mx-auto grid max-w-container scroll-mt-20 grid-cols-1 gap-7 px-4 py-8 md:px-8 md:py-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:pb-16"
    >
      <!-- Sidebar (desktop) -->
      <aside class="hidden lg:block">
        <div class="sticky top-24">
          <WorkspaceFilters
            :query="query"
            :cities="lookups.cities"
            :features="lookups.features"
            @change="update"
            @reset="resetFilters"
          />
        </div>
      </aside>

      <div class="flex min-w-0 flex-col gap-5">
        <!-- Toolbar -->
        <div class="flex items-center justify-between gap-3">
          <div class="text-start">
            <p class="text-xl font-bold text-fg md:text-2xl" aria-live="polite">
              {{ pending && !items.length ? t("workspaces.loading") : t("workspaces.count", { count: total }, total) }}
            </p>
            <p class="mt-1 text-sm text-fg-muted">{{ scopeLine }}</p>
          </div>
          <button
            type="button"
            class="inline-flex shrink-0 items-center gap-2 rounded-[10px] border border-primary px-4 py-2.5 text-sm font-bold text-primary-deep lg:hidden"
            :aria-expanded="filtersOpen"
            aria-controls="ws-filter-drawer"
            @click="filtersOpen = true"
          >
            <AppIcon :path="mdiTune" :size="18" />
            {{ t("workspaces.filters.title") }}
            <span
              v-if="activeFilterCount"
              class="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-white"
            >{{ activeFilterCount }}</span>
          </button>
        </div>

        <!-- Loading -->
        <div v-if="pending && !items.length" class="flex flex-col gap-5" aria-busy="true">
          <div v-for="n in 4" :key="n" class="h-[380px] animate-pulse rounded-[18px] bg-surface sm:h-[244px]" />
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="flex flex-col items-center gap-4 rounded-card bg-surface px-6 py-14 text-center"
          role="alert"
        >
          <AppIcon :path="mdiAlertCircleOutline" :size="48" class="text-fg-subtle" />
          <p class="text-lg text-fg-muted">{{ t("workspaces.error") }}</p>
          <button
            type="button"
            class="rounded-control bg-primary px-6 py-2.5 font-bold text-white transition hover:bg-primary-deep"
            @click="() => refresh()"
          >
            {{ t("workspaces.retry") }}
          </button>
        </div>

        <!-- Results -->
        <template v-else-if="items.length">
          <ul class="flex flex-col gap-5" :class="{ 'opacity-60 transition-opacity': pending }">
            <li v-for="place in items" :key="place.id">
              <WorkspaceResultCard :place="place" />
            </li>
          </ul>
          <ToursPagination
            class="mt-2"
            :model-value="query.page"
            :total-pages="totalPages"
            :disabled="pending"
            @update:model-value="(p: number) => update({ page: p }, true)"
          />
        </template>

        <!-- Empty -->
        <div
          v-else
          class="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-surface px-6 py-16 text-center"
        >
          <AppIcon :path="mdiMagnify" :size="48" class="text-fg-subtle" />
          <p class="text-fg-muted">{{ t("workspaces.empty") }}</p>
          <button
            type="button"
            class="h-11 rounded-[10px] border-[1.5px] border-primary px-5 font-bold text-primary-deep transition hover:bg-primary/10"
            @click="resetAll"
          >
            {{ t("workspaces.reset_search") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile filter drawer -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200"
        enter-from-class="opacity-0"
        leave-active-class="transition duration-150"
        leave-to-class="opacity-0"
      >
        <div v-if="filtersOpen" class="fixed inset-0 z-50 bg-black/50 lg:hidden" @click.self="filtersOpen = false">
          <div
            id="ws-filter-drawer"
            role="dialog"
            aria-modal="true"
            :aria-label="t('workspaces.filters.title')"
            class="absolute inset-y-0 end-0 flex w-full max-w-[420px] flex-col bg-bg shadow-dropdown"
          >
            <div class="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
              <span class="font-bold text-fg">{{ t("workspaces.filters.title") }}</span>
              <button
                ref="closeBtn"
                type="button"
                class="flex size-10 items-center justify-center rounded-full text-fg-muted hover:bg-bg"
                :aria-label="t('workspaces.close')"
                @click="filtersOpen = false"
              >
                <AppIcon :path="mdiClose" :size="22" />
              </button>
            </div>
            <div class="flex-1 overflow-y-auto p-4">
              <WorkspaceFilters
                :query="query"
                :cities="lookups.cities"
                :features="lookups.features"
                @change="update"
                @reset="resetFilters"
              />
            </div>
            <div class="border-t border-border bg-surface p-4">
              <button
                type="button"
                class="h-12 w-full rounded-control bg-primary font-bold text-white transition hover:bg-primary-deep"
                @click="filtersOpen = false"
              >
                {{ t("workspaces.show_results", { count: total }, total) }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { mdiAlertCircleOutline, mdiClose, mdiMagnify, mdiTune } from "@mdi/js";
import type { WorkspaceQuery } from "~/composables/useWorkspaces";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const { data: lookupsData } = await useWorkspaceLookups();
const lookups = computed(() => lookupsData.value ?? { categories: [], features: [], cities: [] });
const categories = computed(() => lookups.value.categories);

// --- Query <-> URL ---------------------------------------------------------
// Every filter lives in the URL (shareable, survives reload, back button works).
const int = (v: unknown) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

const query = computed<WorkspaceQuery>(() => {
  const q = route.query;
  return {
    category: int(q.category),
    sub: int(q.sub),
    city: int(q.city),
    features: String(q.features ?? "")
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0),
    min: int(q.min),
    max: int(q.max),
    page: int(q.page) ?? 1,
  };
});

function toRouteQuery(q: WorkspaceQuery) {
  const s = (n?: number) => (n ? String(n) : undefined);
  return {
    category: s(q.category),
    sub: s(q.sub),
    city: s(q.city),
    features: q.features.length ? q.features.join(",") : undefined,
    min: s(q.min),
    max: s(q.max),
    page: q.page > 1 ? String(q.page) : undefined,
  };
}

/** Apply a patch. Any change other than paging returns to page 1. */
function update(patch: Partial<WorkspaceQuery>, keepPage = false) {
  const next = { ...query.value, ...patch };
  if (!keepPage) next.page = 1;
  router.push({ query: toRouteQuery(next), hash: keepPage ? "#workspaces-results" : undefined });
}

function resetFilters() {
  update({ city: undefined, min: undefined, max: undefined, features: [] });
}

function resetAll() {
  router.push({ query: {} });
}

const { items, total, totalPages, pending, error, refresh } = useWorkspacesList(query);

// --- View helpers ----------------------------------------------------------
const tabs = computed(() => [{ id: undefined as number | undefined, title: t("workspaces.all") }, ...categories.value]);
const activeCategory = computed(() => categories.value.find((c) => c.id === query.value.category) ?? null);

const scopeLine = computed(() => {
  const city = lookups.value.cities.find((c) => c.id === query.value.city)?.name ?? t("workspaces.filters.all_cities");
  const sub = activeCategory.value?.children.find((c) => c.id === query.value.sub)?.title;
  return [city, sub ?? activeCategory.value?.title ?? t("workspaces.all_types")].join(" · ");
});

const activeFilterCount = computed(
  () => (query.value.city ? 1 : 0) + (query.value.min || query.value.max ? 1 : 0) + query.value.features.length
);

// Mobile drawer: lock page scroll while open, close on Escape.
const filtersOpen = ref(false);
const closeBtn = ref<HTMLButtonElement | null>(null);
watch(filtersOpen, (open) => {
  if (!import.meta.client) return;
  document.documentElement.style.overflow = open ? "hidden" : "";
  if (open) nextTick(() => closeBtn.value?.focus());
});
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") filtersOpen.value = false;
}
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  document.documentElement.style.overflow = "";
});

useSeoMeta({
  title: () => t("workspaces.seo_title"),
  description: () => t("workspaces.seo_description"),
  ogTitle: () => t("workspaces.seo_title"),
  ogDescription: () => t("workspaces.seo_description"),
});
</script>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
