<template>
  <section v-if="categories.length" class="bg-bg py-14 md:py-20" aria-labelledby="home-categories-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL), "view all"
           link on the end side (left in RTL). Wraps on narrow screens. -->
      <div data-reveal="self" class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div class="flex flex-col gap-1.5 text-start">
          <h2
            id="home-categories-title"
            class="text-2xl font-bold text-fg sm:text-3xl md:text-[2.125rem]"
          >
            {{ t("home.categories.title") }}
          </h2>
          <p class="text-sm text-fg-muted sm:text-base md:text-lg">
            {{ subtitle }}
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
      <ul data-reveal="stagger" class="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:mt-10 lg:grid-cols-4">
        <li v-for="cat in categories" :key="cat.key">
          <!-- Figma "cat" card: mint tile, white icon disc, bold title, teal count. -->
          <NuxtLink
            :to="cat.to"
            class="group flex h-full flex-col items-start gap-3 rounded-[18px] bg-[#e6f6f5] p-4 transition duration-300 ease-state hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:gap-3.5 sm:p-6 dark:bg-primary/10"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#13877f] transition-transform duration-300 ease-state group-hover:scale-110 sm:size-11 dark:bg-surface dark:text-primary-deep"
              aria-hidden="true"
            >
              <img
                v-if="cat.iconSrc"
                :src="cat.iconSrc"
                alt=""
                width="24"
                height="24"
                class="size-5 sm:size-6"
              >
              <AppIcon v-else :path="cat.icon" :size="24" class="size-5 sm:size-6" />
            </span>
            <span class="text-base font-bold text-[#101828] sm:text-xl dark:text-fg">
              {{ cat.title }}
            </span>
            <span class="text-sm font-medium text-[#13877f] sm:text-[15px] dark:text-primary-deep">
              {{ cat.count }}
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  mdiArrowLeft,
  mdiCastle,
  mdiLightbulbOnOutline,
  mdiMedicalBag,
  mdiMosqueOutline,
  mdiPaletteOutline,
  mdiPineTree,
  mdiShapeOutline,
  mdiShoppingOutline,
} from "@mdi/js";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Per-category icon, keyed by the tour category `value` from
// `categories.items` (heritage, culture_art, …). `food` uses
// the exported Figma icon; the rest fall back to MDI paths until their Figma
// icons are exported.
const ICON_SRC: Record<string, string> = {
  food: "/icons/categories/food.svg",
};
const ICONS: Record<string, string> = {
  heritage: mdiCastle,
  culture_art: mdiPaletteOutline,
  entrepreneurship: mdiLightbulbOnOutline,
  nature_adventure: mdiPineTree,
  shopping: mdiShoppingOutline,
  medical: mdiMedicalBag,
  religious: mdiMosqueOutline,
};

// Live categories from GET /api/v1/tours/home (`categories.items`); the section
// hides when there are none.
const { data: home } = useToursHome();

const categories = computed(() =>
  (home.value?.categories?.items ?? []).map((c) => ({
    key: c.value,
    iconSrc: ICON_SRC[c.value],
    icon: ICONS[c.value] ?? mdiShapeOutline,
    title: c.label,
    count: t("home.categories.count", { count: c.tours_count ?? 0 }, c.tours_count ?? 0),
    to: localePath({ path: "/tours", query: { category: c.value } }),
  }))
);

// Total tours for the subtitle: the API's `categories.total`, then the hero's
// `hero.stats.tours`, then the sum of category counts; no number at all when
// none is known. Pluralized via the count argument (Arabic has 6 forms).
const subtitle = computed(() => {
  const items = home.value?.categories?.items ?? [];
  const total =
    home.value?.categories?.total ??
    home.value?.hero?.stats?.tours ??
    (items.length ? items.reduce((sum, c) => sum + (c.tours_count ?? 0), 0) : null);
  if (!total) return t("home.categories.subtitle_no_count");
  const count = total.toLocaleString(locale.value === "en" ? "en-US" : "ar-SA");
  return t("home.categories.subtitle", { count }, total);
});
</script>
