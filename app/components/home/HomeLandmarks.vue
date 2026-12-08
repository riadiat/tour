<template>
  <section v-if="regions.length" class="bg-bg py-14 md:py-20" aria-labelledby="home-landmarks-title">
    <div class="mx-auto max-w-container px-4 md:px-8 lg:px-20">
      <!-- Header: centered title + subtitle block, "more" link on the end side
           (left in RTL). -->
      <div data-reveal="self" class="flex items-start gap-4">
        <div class="flex min-w-0 flex-1 flex-col gap-2 text-center">
          <h2
            id="home-landmarks-title"
            class="text-2xl font-bold capitalize text-fg sm:text-3xl md:text-[2.5rem] md:leading-[56px]"
          >
            {{ t("home.landmarks.title") }}
          </h2>
          <p class="text-base text-fg-muted sm:text-lg md:text-2xl md:leading-10">
            {{ t("home.landmarks.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath(`/cities/${activeRegion}`)"
          :aria-label="t('home.landmarks.explore_city', { city: activeCityLabel })"
          class="inline-flex shrink-0 items-center gap-3 px-2 py-1 text-base font-semibold capitalize text-primary transition hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg md:gap-6 md:text-xl md:leading-8"
        >
          <span>{{ t("home.landmarks.more") }}</span>
          <AppIcon :path="mdiChevronLeft" :size="24" class="ltr:rotate-180" />
        </NuxtLink>
      </div>

      <!-- Region chips. Items keep their natural order (active region first, so
           it lands on the start/right edge). Scrollable on small screens, wraps
           and centers from large up. -->
      <ul
        class="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center md:overflow-visible"
      >
        <li v-for="r in regions" :key="r.key" class="shrink-0">
          <button
            type="button"
            class="whitespace-nowrap rounded-[18px] border px-3.5 py-[7px] text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="
              activeRegion === r.key
                ? 'border-transparent bg-primary font-bold text-white'
                : 'border-border bg-surface font-semibold text-fg hover:border-primary/40'
            "
            :aria-pressed="activeRegion === r.key"
            @click="activeRegion = r.key"
          >
            {{ r.label }}
          </button>
        </li>
      </ul>

      <!-- Landmarks / figures toggle (segmented control, centered). -->
      <div class="mt-6 flex justify-center">
        <div class="inline-flex items-center gap-1 rounded-[26px] bg-primary/[0.08] p-1">
          <button
            v-for="m in modes"
            :key="m.key"
            type="button"
            class="inline-flex items-center gap-2 rounded-[22px] px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-[22px] sm:text-base"
            :class="
              activeMode === m.key
                ? 'bg-primary-darkest font-bold text-white'
                : 'font-semibold text-fg hover:text-primary-deep'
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
        class="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:justify-center md:overflow-visible"
      >
        <li v-for="ty in types" :key="ty.key" class="shrink-0">
          <button
            type="button"
            class="whitespace-nowrap rounded-[10px] px-3.5 py-[7px] text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="
              activeType === ty.key
                ? 'bg-primary-darkest font-bold text-white'
                : 'bg-border font-semibold text-fg hover:bg-primary/10'
            "
            :aria-pressed="activeType === ty.key"
            @click="activeType = ty.key"
          >
            {{ ty.label }}
          </button>
        </li>
      </ul>

      <!-- Cards: 1 col on mobile → 5 across on wide screens (per design).
           Natural document flow keeps the first card on the start side. -->
      <ul data-reveal="stagger" class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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
// re-queries GET /api/v1/tours/highlights. The section hides when there are
// no regions.
const { data: home } = useToursHome();
const ch = computed(() => home.value?.city_highlights);

// --- Filter state -------------------------------------------------------
// Holds the API `region_id` (as string) / kind / category values.
// The region defaults to the API's preselected one and is *derived* (not set
// in a watcher) so the server renders the same selection as the client: an
// SSR watcher runs before the home payload lands and never re-runs, which
// rendered "(0)" counts and a broken /cities/ link → hydration mismatch.
const pickedRegion = ref("");
const activeRegion = computed({
  get: () =>
    pickedRegion.value ||
    (ch.value?.selected_region_id != null
      ? String(ch.value.selected_region_id)
      : (regions.value[0]?.key ?? "")),
  set: (v: string) => (pickedRegion.value = v),
});
const activeMode = ref<string>("landmark");
const activeType = ref<string>("all");

const regions = computed(() =>
  (ch.value?.regions ?? []).map((x) => ({ key: String(x.id), label: x.name, counts: x.counts }))
);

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
  const countFor = (v: string) => region?.counts?.[v as "landmark" | "figure"] ?? 0;
  const iconFor = (v: string) => (v === "figure" ? mdiAccountOutline : mdiBankOutline);
  return (ch.value?.kinds ?? []).map((k) => ({
    key: k.value,
    label: k.label,
    count: countFor(k.value),
    icon: iconFor(k.value),
  }));
});

const types = computed(() => [
  { key: "all", label: t("home.landmarks.types.all") },
  ...(ch.value?.categories ?? []).map((c) => ({ key: c.value, label: c.label })),
]);

// A new payload (e.g. locale switch) resets to the API's preselected region.
watch(ch, () => (pickedRegion.value = ""));

// --- Cards --------------------------------------------------------------
const highlights = useTourHighlights();
// Items fetched after a filter change; `null` means "show the payload's
// initial grid" (which already matches the preselected region + landmarks).
const fetched = ref<HighlightItem[] | null>(null);
const loading = ref(false);

async function loadHighlights() {
  if (!activeRegion.value) return;
  loading.value = true;
  try {
    const res = await highlights({
      region_id: Number(activeRegion.value) || undefined,
      kind: activeMode.value,
      category: activeType.value === "all" ? undefined : activeType.value,
      paginate: 10,
    });
    fetched.value = res.data;
  } catch {
    // Keep whatever is on screen on a failed refresh.
  } finally {
    loading.value = false;
  }
}

// Refetch on any filter change (the initial render uses the payload grid).
watch([activeRegion, activeMode, activeType], (_, old) => {
  // Skip the region being adopted from the payload on first load.
  if (old[0] === "" && fetched.value === null) return;
  loadHighlights();
});

function formatDay(value?: string | null) {
  if (!value) return { day: undefined, month: undefined };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { day: undefined, month: undefined };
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
    hostImage: h.guide?.photo ?? "",
    hostName: h.guide?.name ?? "",
    hostLabel: t("home.landmarks.host_label"),
    price: h.price != null ? String(h.price) : "",
    priceUnit: t("place.per_person"),
    currency: t("place.currency"),
    // There is no landmark detail page: a card opens the city page of the
    // landmark's own `region_id` and scrolls to *that* landmark's card there
    // (`#landmark-{id}`, rendered by CityLandmarkCard). So every card links to
    // a different place even when they share a region. Without a region_id
    // the card isn't a link (no guessed destination).
    to: h.region_id != null ? localePath(`/cities/${h.region_id}`) + `#landmark-${h.id}` : undefined,
  };
}

// Once the user has filtered, show exactly what `/highlights` returned (even
// if empty — that's a real result); otherwise the payload's initial grid.
const cards = computed(() => (fetched.value ?? ch.value?.items ?? []).map(mapItem));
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
