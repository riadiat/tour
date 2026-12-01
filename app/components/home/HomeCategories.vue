<template>
  <section class="bg-bg py-14 md:py-20" aria-labelledby="home-categories-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL), "view all"
           link on the end side (left in RTL). Wraps on narrow screens. -->
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div class="flex flex-col gap-1.5 text-start">
          <h2
            id="home-categories-title"
            class="text-2xl font-bold text-fg sm:text-3xl md:text-[2.125rem]"
          >
            {{ t("home.categories.title") }}
          </h2>
          <p class="text-sm text-fg-muted sm:text-base md:text-lg">
            {{ t("home.categories.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath('/tours')"
          class="inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary transition hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <span>{{ t("home.categories.more") }}</span>
          <AppIcon :path="mdiArrowLeft" :size="18" class="ltr:rotate-180" />
        </NuxtLink>
      </div>

      <!-- Grid: 2 columns on mobile, 4 from large up. Cards flow naturally in the
           document direction, so the first card sits on the start side (right in
           RTL) — no manual reversing needed. -->
      <ul class="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:mt-10 lg:grid-cols-4">
        <li v-for="cat in categories" :key="cat.key">
          <NuxtLink
            :to="cat.to"
            class="home-cat-tile group flex h-full flex-col items-start gap-3 rounded-[18px] p-4 transition duration-300 ease-state hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:gap-3.5 sm:p-6"
            :style="{ '--tile': cat.bg, '--accent': cat.accent }"
          >
            <span
              class="size-9 shrink-0 rounded-full transition-transform duration-300 ease-state group-hover:scale-110 sm:size-11"
              :style="{ backgroundColor: cat.circle }"
              aria-hidden="true"
            />
            <span class="text-base font-bold text-[#101828] sm:text-xl dark:text-fg">
              {{ cat.title }}
            </span>
            <span class="home-cat-count text-sm font-medium sm:text-[15px]">
              {{ cat.count }}
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

// Per-category pastel tile + accent (the Figma palette). Keyed by the category
// `value` the API returns so live items pick up the right colour; a rotating
// fallback covers any value we don't have a swatch for. Counts for the local
// fallback sum to 80 (see subtitle).
const SWATCHES = [
  { bg: "#f4ebff", accent: "#6941c6" },
  { bg: "#ecfdf3", accent: "#067647" },
  { bg: "#fef0e6", accent: "#c2570c" },
  { bg: "#e6f7f6", accent: "#13877f" },
  { bg: "#f0f9ff", accent: "#026aa2" },
  { bg: "#eff8ff", accent: "#175cd3" },
  { bg: "#fffaeb", accent: "#b54708" },
  { bg: "#fef3f2", accent: "#b42318" },
] as const;

const PALETTE: Record<string, (typeof SWATCHES)[number]> = {
  culture: SWATCHES[0],
  nature: SWATCHES[1],
  business: SWATCHES[2],
  heritage: SWATCHES[3],
  wellness: SWATCHES[4],
  religious: SWATCHES[5],
  shopping: SWATCHES[6],
  food: SWATCHES[7],
};

const FALLBACK = [
  { key: "culture", count: 9 },
  { key: "nature", count: 11 },
  { key: "business", count: 16 },
  { key: "heritage", count: 18 },
  { key: "wellness", count: 5 },
  { key: "religious", count: 8 },
  { key: "shopping", count: 6 },
  { key: "food", count: 7 },
] as const;

// Live categories from GET /api/v1/tours/home (`categories.items`), falling back
// to the localized local set when the endpoint is unavailable.
const { data: home } = useToursHome();

function tile(key: string, label: string, count: number, i: number) {
  const sw = PALETTE[key] ?? SWATCHES[i % SWATCHES.length]!;
  return {
    key,
    bg: sw.bg,
    accent: sw.accent,
    circle: `${sw.accent}26`, // accent @ 15% opacity (0x26 ≈ 0.15 * 255)
    title: label,
    count: t("home.categories.count", { count }),
    to: localePath(`/tours?type=${key}`),
  };
}

const categories = computed(() => {
  const api = home.value?.categories?.items;
  if (api?.length) {
    return api.map((c, i) => tile(c.value, c.label, c.tours_count, i));
  }
  return FALLBACK.map((s, i) => tile(s.key, t(`home.categories.items.${s.key}`), s.count, i));
});
</script>

<style scoped>
/* Light defaults for the per-category pastel tile + accent count (dynamic
   values arrive via the inline `--tile` / `--accent` CSS vars). The dark-mode
   override lives in main.css as a global `html.dark` rule, which has the
   specificity to beat these without fighting the inline styles. */
.home-cat-tile {
  background-color: var(--tile);
}
.home-cat-count {
  color: var(--accent);
}
</style>
