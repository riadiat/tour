<template>
  <section class="bg-bg py-14 md:py-20" aria-labelledby="home-landmarks-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL), "more"
           link on the end side (left in RTL). Wraps on narrow screens. -->
      <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div class="flex flex-1 flex-col gap-2 text-start">
          <h2
            id="home-landmarks-title"
            class="text-2xl font-bold capitalize text-fg sm:text-3xl md:text-[2.5rem] md:leading-tight"
          >
            {{ t("home.landmarks.title") }}
          </h2>
          <p class="max-w-3xl text-base text-fg-muted sm:text-lg md:text-xl">
            {{ t("home.landmarks.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath(`/cities/${activeRegion}`)"
          class="mt-1 inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary transition hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <span>{{ t("home.landmarks.explore_city", { city: activeCityLabel }) }}</span>
          <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:rotate-180" />
        </NuxtLink>
      </div>

      <!-- Region chips. Items keep their natural order (active region first, so
           it lands on the start/right edge). Scrollable on small screens, wraps
           and centers from large up. -->
      <ul
        class="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1 md:mt-10 md:flex-wrap md:justify-center md:overflow-visible"
      >
        <li v-for="r in regions" :key="r.key" class="shrink-0">
          <button
            type="button"
            class="rounded-[18px] border px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="
              activeRegion === r.key
                ? 'border-transparent bg-primary text-white'
                : 'border-border bg-surface text-fg hover:border-primary/40'
            "
            :aria-pressed="activeRegion === r.key"
            @click="activeRegion = r.key"
          >
            {{ r.label }}
          </button>
        </li>
      </ul>

      <!-- Landmarks / figures toggle (segmented control, centered). -->
      <div class="mt-5 flex justify-center">
        <div class="inline-flex items-center gap-1 rounded-[26px] bg-primary/[0.08] p-1">
          <button
            v-for="m in modes"
            :key="m.key"
            type="button"
            class="inline-flex items-center gap-2 rounded-[22px] px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-5 sm:text-base"
            :class="
              activeMode === m.key ? 'bg-primary-darkest text-white' : 'text-fg-muted'
            "
            :aria-pressed="activeMode === m.key"
            @click="activeMode = m.key"
          >
            <AppIcon :path="m.icon" :size="18" />
            <span>{{ m.label }} ({{ m.count }})</span>
          </button>
        </div>
      </div>

      <!-- Type filters. Active ("all") first so it sits on the start/right edge. -->
      <ul
        class="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center md:overflow-visible"
      >
        <li v-for="ty in types" :key="ty.key" class="shrink-0">
          <button
            type="button"
            class="rounded-[10px] px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="
              activeType === ty.key
                ? 'bg-primary-darkest text-white'
                : 'bg-surface-muted text-fg hover:bg-border'
            "
            :aria-pressed="activeType === ty.key"
            @click="activeType = ty.key"
          >
            {{ ty.label }}
          </button>
        </li>
      </ul>

      <!-- Cards: 1 col on mobile, 2 on small, 4 from large up. Natural document
           flow keeps the first card on the start side (right in RTL). -->
      <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-10 lg:grid-cols-4">
        <li v-for="c in cards" :key="c.key">
          <LandmarkCard v-bind="c" />
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  mdiChevronLeft,
  mdiBankOutline,
  mdiAccountOutline,
} from "@mdi/js";
import type { HighlightItem } from "~/types";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Live "explore cities" data from GET /api/v1/tours/home (`city_highlights`).
// The initial grid ships inside that payload; changing region/kind/category
// re-queries GET /api/v1/tours/highlights. Falls back to the localized sample
// set (below) when the endpoint is unavailable.
const { data: home } = useToursHome();
const ch = computed(() => home.value?.city_highlights);

// --- Fallback copy (localized) when the API is unavailable --------------
// The active option leads each array so it renders on the start edge (right
// in RTL), matching the Figma. Arrays are NOT reversed — natural flow handles
// direction.
const REGION_KEYS = [
  "riyadh", "makkah", "madinah", "qassim", "eastern", "asir", "hail",
  "tabuk", "jouf", "northern", "jazan", "najran", "bahah",
] as const;

const TYPE_KEYS = [
  "all", "historic", "heritage", "cultural", "religious", "entertainment", "natural",
] as const;

// --- Filter state -------------------------------------------------------
// Holds the API `region_id` (as string) / kind / category values; defaults to
// the fallback keys until the payload arrives.
const activeRegion = ref("riyadh");
const activeMode = ref<string>("landmark");
const activeType = ref<string>("all");

const regions = computed(() => {
  const r = ch.value?.regions;
  if (r?.length) {
    return r.map((x) => ({ key: String(x.id), label: x.name, counts: x.counts }));
  }
  return REGION_KEYS.map((key) => ({
    key,
    label: t(`home.landmarks.regions.${key}`),
    counts: undefined as { landmark: number; figure: number } | undefined,
  }));
});

// Label of the currently selected region — used by the "explore city" link
// that opens that city's full details page (/cities/[id]).
const activeCityLabel = computed(
  () =>
    regions.value.find((r) => r.key === activeRegion.value)?.label ??
    regions.value[0]?.label ??
    ""
);

const modes = computed(() => {
  const region = regions.value.find((r) => r.key === activeRegion.value);
  const countFor = (v: string) =>
    region?.counts?.[v as "landmark" | "figure"] ?? 0;
  const iconFor = (v: string) => (v === "figure" ? mdiAccountOutline : mdiBankOutline);

  const kinds = ch.value?.kinds;
  if (kinds?.length) {
    return kinds.map((k) => ({
      key: k.value,
      label: k.label,
      count: countFor(k.value),
      icon: iconFor(k.value),
    }));
  }
  return [
    { key: "landmark", label: t("home.landmarks.modes.landmarks"), count: 86, icon: mdiBankOutline },
    { key: "figure", label: t("home.landmarks.modes.figures"), count: 24, icon: mdiAccountOutline },
  ];
});

const types = computed(() => {
  const cats = ch.value?.categories;
  if (cats?.length) {
    return [
      { key: "all", label: t("home.landmarks.types.all") },
      ...cats.map((c) => ({ key: c.value, label: c.label })),
    ];
  }
  return TYPE_KEYS.map((key) => ({ key, label: t(`home.landmarks.types.${key}`) }));
});

// Adopt the API's preselected region once the payload lands.
watch(
  ch,
  (val) => {
    if (!val) return;
    activeRegion.value =
      val.selected_region_id != null
        ? String(val.selected_region_id)
        : (regions.value[0]?.key ?? activeRegion.value);
  },
  { immediate: true }
);

// --- Cards --------------------------------------------------------------
const highlights = useTourHighlights();
// Items fetched after a filter change; `null` means "show the payload's
// initial grid" (which already matches the preselected region + landmarks).
const fetched = ref<HighlightItem[] | null>(null);
const loading = ref(false);

async function loadHighlights() {
  if (!ch.value) return; // No live data → keep the localized fallback grid.
  loading.value = true;
  try {
    const res = await highlights({
      region_id: Number(activeRegion.value) || undefined,
      kind: activeMode.value,
      category: activeType.value === "all" ? undefined : activeType.value,
      paginate: 8,
    });
    fetched.value = res.data;
  } catch {
    // Keep whatever is on screen on a failed refresh.
  } finally {
    loading.value = false;
  }
}

// Refetch on any filter change (the initial render uses the payload grid).
watch([activeRegion, activeMode, activeType], loadHighlights);

function formatDay(value?: string | null) {
  if (!value) return { day: 18, month: t("home.landmarks.month") };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { day: 18, month: t("home.landmarks.month") };
  return {
    day: d.getDate(),
    month: new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
      month: "long",
    }).format(d),
  };
}

function mapItem(h: HighlightItem) {
  const { day, month } = formatDay(h.available_on);
  return {
    key: String(h.id),
    image: h.image,
    day,
    month,
    type: h.category?.label ?? "",
    title: h.title,
    rating: h.rating != null ? String(h.rating) : "",
    hostImage: h.guide?.photo ?? "/guides/guide-1.png",
    hostName: h.guide?.name ?? t("home.landmarks.host_name"),
    hostLabel: t("home.landmarks.host_label"),
    price: h.price != null ? String(h.price) : "",
    priceUnit: t("place.per_person"),
    currency: t("place.currency"),
    // A landmark card opens the city it belongs to (/cities/[id]); fall back to
    // the currently selected region when the item doesn't carry its own.
    to: localePath(`/cities/${h.region_id ?? activeRegion.value}`),
  };
}

// Localized sample grid — reuses hero imagery and a guide avatar as placeholders.
const FALLBACK = [
  { key: "riyadh", image: "/hero/riyadh.png", type: "historic" },
  { key: "almajmaah", image: "/hero/abha.png", type: "heritage" },
  { key: "aldawadmi_palaces", image: "/hero/diriyah.png", type: "historic" },
  { key: "aldawadmi_saja", image: "/hero/hegra.png", type: "natural" },
] as const;

const cards = computed(() => {
  // Once the user has filtered, show exactly what `/highlights` returned (even
  // if empty — that's a real result). Otherwise show the payload's initial
  // grid, falling back to the localized sample set when it's empty/absent.
  if (fetched.value) return fetched.value.map(mapItem);
  const items = ch.value?.items;
  if (items?.length) return items.map(mapItem);
  return FALLBACK.map((s) => ({
    key: s.key,
    image: s.image,
    day: 18,
    month: t("home.landmarks.month"),
    type: t(`home.landmarks.types.${s.type}`),
    title: t(`home.landmarks.items.${s.key}.title`),
    rating: "4.3",
    hostImage: "/guides/guide-1.png",
    hostName: t("home.landmarks.host_name"),
    hostLabel: t("home.landmarks.host_label"),
    price: "380",
    priceUnit: t("place.per_person"),
    currency: t("place.currency"),
    to: localePath(`/cities/${activeRegion.value}`),
  }));
});
</script>

<style scoped>
/* Hide the scrollbar while keeping the chip rows scrollable/swipeable. */
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
