<template>
  <section
    class="relative isolate -mt-16 w-full overflow-hidden text-white md:-mt-20"
    aria-labelledby="home-hero-title"
  >
    <!-- Background: an auto-playing, crossfading Swiper of Saudi landmarks. The
         active slide IS the full-bleed background of the hero. -->
    <ClientOnly>
      <Swiper
        :modules="[SwiperAutoplay, SwiperEffectFade]"
        effect="fade"
        :fade-effect="{ crossFade: true }"
        :rewind="true"
        :allow-touch-move="false"
        :autoplay="autoplay"
        :speed="1200"
        class="absolute inset-0 -z-20 h-full w-full"
        @swiper="onSwiper"
        @slide-change="onSlideChange"
      >
        <SwiperSlide v-for="(s, i) in slides" :key="s.key" class="h-full w-full">
          <NuxtImg
            :src="s.img"
            :alt="s.caption"
            width="1920"
            height="1080"
            format="webp"
            quality="70"
            :preload="i === 0"
            :fetchpriority="i === 0 ? 'high' : 'auto'"
            :loading="i === 0 ? 'eager' : 'lazy'"
            class="absolute inset-0 h-full w-full object-cover object-center"
          />
        </SwiperSlide>
      </Swiper>

      <!-- SSR / no-JS fallback: first landmark as a static background. -->
      <template #fallback>
        <NuxtImg
          :src="slides[0].img"
          :alt="slides[0].caption"
          width="1920"
          height="1080"
          format="webp"
          quality="70"
          preload
          fetchpriority="high"
          class="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
      </template>
    </ClientOnly>

    <!-- Deep-teal wash, darkest on the content (start) side for text contrast. -->
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 from-primary-darkest/90 via-primary-darkest/60 via-[55%] to-primary-darkest/10 ltr:bg-gradient-to-r rtl:bg-gradient-to-l"
    />
    <!-- Vertical darkening: top for header legibility, bottom for the search card. -->
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-gradient-to-t from-primary-darkest/70 via-transparent to-primary-darkest/40"
    />

    <div
      class="relative z-10 mx-auto flex min-h-[100svh] max-w-container flex-col px-4 pb-8 pt-28 md:px-8 md:pb-10 md:pt-32 lg:px-12"
    >
      <!-- Headline cluster — hugs the start side (right in RTL). Badge, title
           and subtitle follow the active slide and crossfade with it. -->
      <div class="flex flex-col items-start gap-5 text-start">
        <Transition
          mode="out-in"
          enter-active-class="transition duration-500 ease-out motion-reduce:transition-none"
          enter-from-class="opacity-0 translate-y-2"
          leave-active-class="transition duration-300 ease-in motion-reduce:transition-none"
          leave-to-class="opacity-0"
        >
          <div :key="active.key" class="flex flex-col items-start gap-5">
            <span
              v-if="headline.badge"
              class="inline-flex items-center rounded-full bg-accent-deep px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm"
            >
              {{ headline.badge }}
            </span>

            <h1
              id="home-hero-title"
              class="font-bold leading-[1.3] [text-shadow:0_2px_24px_rgb(0_0_0/0.45)]"
            >
              <span
                v-for="(line, i) in headline.lines"
                :key="i"
                class="block text-3xl sm:text-4xl lg:text-5xl xl:text-[52px]"
                :class="{ 'mt-1': i > 0 }"
              >
                {{ line }}
              </span>
            </h1>

            <p
              v-if="headline.subtitle"
              class="max-w-[640px] text-base leading-[1.7] text-white/90 sm:text-lg lg:text-xl"
            >
              {{ headline.subtitle }}
            </p>
          </div>
        </Transition>

        <!-- Stats — read right→left in RTL: rating, tours, travelers, guides, destinations -->
        <div v-if="stats.length" class="hero-in hero-in-1 mt-3 flex flex-wrap items-end gap-x-8 gap-y-4 sm:gap-x-12">
          <div v-for="s in stats" :key="s.key" class="flex flex-col items-start">
            <span class="flex items-center gap-1 text-2xl font-bold sm:text-[26px]">
              {{ s.value }}
              <AppIcon v-if="s.star" :path="mdiStar" :size="18" class="text-warning" />
            </span>
            <span class="text-sm text-white/80">{{ s.label }}</span>
          </div>
        </div>
      </div>

      <!-- Bottom cluster: tabs + search card + meta row -->
      <div class="hero-in hero-in-2 mt-auto pt-10">
        <!-- Category tabs — the active one connects to the white search card -->
        <div class="flex items-end gap-1.5">
          <button
            v-for="tb in tabs"
            :key="tb"
            type="button"
            class="flex flex-col items-start rounded-t-[14px] px-4 pb-3 pt-2.5 text-start transition sm:px-5"
            :class="activeTab === tb
              ? 'theme-light bg-white text-primary-deep'
              : 'bg-primary-darkest/55 text-white backdrop-blur-sm hover:bg-primary-darkest/70'"
            :aria-pressed="activeTab === tb"
            @click="activeTab = tb"
          >
            <span class="text-base font-bold sm:text-lead">
              {{ t(`home.hero.tabs.${tb}.title`) }}
            </span>
            <span
              class="hidden text-xs sm:block"
              :class="activeTab === tb ? 'text-fg-muted' : 'text-white/80'"
            >
              {{ t(`home.hero.tabs.${tb}.sub`) }}
            </span>
          </button>
        </div>

        <!-- Search card (floating white panel). Each field opens a small picker
             fed by `hero.search`; submitting hands the choices to /tours in the
             URL, where the listing turns them into tours/schedule filters. -->
        <form
          ref="formEl"
          class="theme-light flex flex-col gap-2 rounded-b-panel rounded-se-panel bg-white p-2.5 shadow-[0_12px_40px_0_rgba(0,0,0,0.18)] lg:flex-row lg:items-center lg:p-3"
          @submit.prevent="onSearch"
          @keydown.esc="openField = null"
        >
          <div class="flex flex-1 flex-col lg:flex-row lg:items-center">
            <template v-for="(f, i) in fields" :key="f.key">
              <div class="relative" :class="f.wide ? 'lg:min-w-[240px]' : 'lg:min-w-[150px]'">
                <button
                  type="button"
                  class="flex w-full flex-col items-start gap-1 rounded-xl px-4 py-2.5 text-start transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill lg:px-6"
                  :aria-expanded="openField === f.key"
                  :aria-controls="`hero-field-${f.key}`"
                  @click="toggleField(f.key)"
                >
                  <span class="text-meta font-semibold text-primary-deep">
                    {{ t(`home.hero.fields.${f.key}.label`) }}
                  </span>
                  <span
                    class="line-clamp-1 text-ui font-medium sm:text-base"
                    :class="fieldHasValue(f.key) ? 'text-fg' : 'text-fg-muted'"
                  >
                    {{ fieldText(f.key) }}
                  </span>
                </button>

                <!-- Picker panel -->
                <div
                  v-if="openField === f.key"
                  :id="`hero-field-${f.key}`"
                  class="absolute bottom-full start-0 z-30 mb-2 w-full min-w-[260px] rounded-card bg-white p-2 text-fg shadow-dropdown lg:w-auto"
                >
                  <!-- Destination / type: single-choice lists -->
                  <ul
                    v-if="f.key === 'destination' || f.key === 'type'"
                    role="listbox"
                    class="max-h-72 overflow-y-auto"
                  >
                    <li v-for="opt in listOptions(f.key)" :key="opt.value">
                      <button
                        type="button"
                        role="option"
                        :aria-selected="selected[f.key] === opt.value"
                        class="flex w-full items-center justify-between gap-3 rounded-tile px-3 py-2.5 text-start text-ui transition hover:bg-primary/5"
                        :class="selected[f.key] === opt.value ? 'font-semibold text-primary-deep' : ''"
                        @click="choose(f.key, opt.value)"
                      >
                        {{ opt.label }}
                        <AppIcon v-if="selected[f.key] === opt.value" :path="mdiCheck" :size="18" class="shrink-0 text-primary-deep" />
                      </button>
                    </li>
                  </ul>

                  <!-- Date: native picker, today onwards -->
                  <div v-else-if="f.key === 'date'" class="flex flex-col gap-3 p-2">
                    <input
                      v-model="selected.date"
                      type="date"
                      :min="today"
                      :aria-label="t('home.hero.fields.date.label')"
                      class="w-full rounded-tile border border-border px-3 py-2.5 text-ui text-fg outline-none focus:border-primary"
                      @change="openField = null"
                    />
                    <button
                      type="button"
                      class="self-start text-sm font-semibold text-primary-deep hover:underline"
                      @click="choose('date', '')"
                    >
                      {{ t("home.hero.fields.date.value") }}
                    </button>
                  </div>

                  <!-- Budget: max price per person -->
                  <div v-else class="flex flex-col gap-3 p-3">
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-fg-muted">{{ t("home.hero.fields.budget.label") }}</span>
                      <span class="font-bold text-primary-deep">{{ fieldText("budget") }}</span>
                    </div>
                    <input
                      v-model.number="budget"
                      type="range"
                      :min="BUDGET_STEP"
                      :max="maxPrice"
                      :step="BUDGET_STEP"
                      class="w-full accent-primary"
                      :aria-label="t('home.hero.fields.budget.label')"
                    />
                    <button
                      type="button"
                      class="self-start text-sm font-semibold text-primary-deep hover:underline"
                      @click="choose('budget', '')"
                    >
                      {{ t("home.hero.fields.budget.any") }}
                    </button>
                  </div>
                </div>
              </div>
              <span
                v-if="i < fields.length - 1"
                aria-hidden="true"
                class="h-px w-full bg-border lg:h-11 lg:w-px"
              />
            </template>
          </div>

          <button
            type="submit"
            class="flex items-center justify-center gap-2 rounded-[14px] bg-primary-fill px-6 py-3.5 text-base font-bold text-white shadow-glow-teal transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 lg:px-9"
          >
            <AppIcon :path="mdiMagnify" :size="20" />
            {{ t("home.hero.search_cta") }}
          </button>
        </form>

        <!-- Meta row: trip-planner link + current-slide caption & pagination dots -->
        <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
          <NuxtLink
            :to="localePath('/plan')"
            class="group inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 sm:text-base"
          >
            <AppIcon
              :path="mdiArrowRight"
              :size="18"
              class="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            />
            {{ t("home.hero.planner") }}
          </NuxtLink>

          <div class="flex items-center gap-4">
            <span
              class="hidden items-center gap-1.5 rounded-full bg-black/35 px-3.5 py-1.5 text-sm font-semibold backdrop-blur-sm sm:inline-flex"
            >
              <AppIcon :path="mdiMapMarker" :size="15" class="shrink-0 text-accent" />
              {{ active.caption }}
            </span>
            <div class="flex items-center gap-2">
              <button
                v-for="(s, i) in slides"
                :key="s.key"
                type="button"
                class="flex h-6 min-w-[24px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                :aria-label="t('home.hero.goto_slide', { place: s.caption })"
                :aria-current="i === activeIndex"
                @click="goTo(i)"
              >
                <span
                  aria-hidden="true"
                  class="h-2.5 rounded-full transition-[width,background-color] duration-300 ease-state motion-reduce:transition-none"
                  :class="i === activeIndex ? 'w-7 bg-accent' : 'w-2.5 bg-white/50 hover:bg-white/80'"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiMagnify, mdiMapMarker, mdiStar, mdiArrowRight, mdiCheck } from "@mdi/js";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay as SwiperAutoplay, EffectFade as SwiperEffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Live hero from GET /api/v1/tours/home (`hero`): rotating slides + headline
// stats. The local Saudi-landmark photos are only a decorative background until
// slides arrive; stats render only from the API (hidden when absent).
const { data: home } = useToursHome();

// Six Saudi landmarks — images live in app/assets/images/hero, served at /hero.
const LOCAL_SLIDES = [
  { key: "riyadh", img: "/img/hero/riyadh.png" },
  { key: "alula", img: "/img/hero/alula.png" },
  { key: "hegra", img: "/img/hero/hegra.png" },
  { key: "diriyah", img: "/img/hero/diriyah.png" },
  { key: "jeddah", img: "/img/hero/jeddah.png" },
  { key: "abha", img: "/img/hero/abha.png" },
] as const;

const slides = computed(() => {
  const api = home.value?.hero?.slides;
  if (api?.length) {
    return api.map((s, i) => ({
      key: `api-${i}`,
      img: s.image,
      caption: s.caption || s.title || "",
      badge: s.badge || "",
      title: s.title || "",
      subtitle: s.subtitle || "",
    }));
  }
  return LOCAL_SLIDES.map((s) => ({
    key: s.key,
    img: s.img,
    caption: t(`home.hero.slides.${s.key}`),
    badge: "",
    title: "",
    subtitle: "",
  }));
});

// Ordered so RTL reads right→left as rating, tours, travelers, guides, destinations.
// A `null` stat from the API is dropped entirely ("null = hide the element").
const stats = computed(() => {
  const s = home.value?.hero?.stats;
  const fmt = (n: number) => n.toLocaleString(locale.value === "en" ? "en-US" : "ar-SA");
  if (s) {
    const out: { key: string; value: string; star?: boolean; label: string }[] = [];
    if (s.rating != null)
      out.push({ key: "rating", value: String(s.rating), star: true, label: t("home.hero.stats.rating") });
    if (s.tours != null)
      out.push({ key: "tours", value: fmt(s.tours), label: t("home.hero.stats.tours") });
    if (s.travelers != null)
      out.push({ key: "travelers", value: fmt(s.travelers), label: t("home.hero.stats.travelers") });
    if (s.guides != null)
      out.push({ key: "guides", value: fmt(s.guides), label: t("home.hero.stats.guides") });
    if (s.destinations != null)
      out.push({ key: "destinations", value: fmt(s.destinations), label: t("home.hero.stats.destinations") });
    return out;
  }
  return [];
});

const tabs = ["trips", "experiences", "explore"] as const;
const activeTab = ref<(typeof tabs)[number]>("trips");

const fields = [
  { key: "destination", wide: true },
  { key: "date", wide: false },
  { key: "type", wide: false },
  { key: "budget", wide: false },
] as const;

const activeIndex = ref(0);
const active = computed(() => slides.value[activeIndex.value] ?? slides.value[0]!);

// Badge / title / subtitle of the active slide. Any field a slide leaves empty
// (or every field, when the API is down) falls back to the localized copy.
const headline = computed(() => {
  const s = active.value;
  return {
    badge: s.badge || t("home.hero.badge"),
    lines: s.title ? [s.title] : [t("home.hero.title_line1"), t("home.hero.title_line2")],
    subtitle: s.subtitle || t("home.hero.subtitle"),
  };
});

const swiperInstance = shallowRef<SwiperType>();
function onSwiper(swiper: SwiperType) {
  swiperInstance.value = swiper;
}
function onSlideChange(swiper: SwiperType) {
  activeIndex.value = swiper.realIndex;
}
function goTo(index: number) {
  activeIndex.value = index;
  swiperInstance.value?.slideToLoop(index);
}

// --- Search ---------------------------------------------------------------
// Options come from `hero.search` (cities, categories, max price). The API has
// no city filter yet, so the listing filters by the city's region, looked up
// in `planner.destinations.cities`; the city id travels along for the chip.
type FieldKey = (typeof fields)[number]["key"];

const BUDGET_STEP = 50;
const search = computed(() => home.value?.hero?.search);
const maxPrice = computed(() => {
  const m = search.value?.max_price ?? 0;
  return Math.max(BUDGET_STEP, Math.ceil(m / BUDGET_STEP) * BUDGET_STEP);
});

const selected = reactive({ destination: "", date: "", type: "", budget: "" });
// The slider works on a number; "" (any budget) parks it at the maximum.
const budget = computed({
  get: () => (selected.budget ? Number(selected.budget) : maxPrice.value),
  set: (v: number) => {
    selected.budget = v >= maxPrice.value ? "" : String(v);
  },
});

const today = new Date().toISOString().slice(0, 10);
const money = (n: number) => n.toLocaleString(locale.value === "en" ? "en-US" : "ar-SA");

function listOptions(key: FieldKey) {
  if (key === "destination")
    return [
      { value: "", label: t("home.hero.fields.destination.any") },
      ...(search.value?.destinations ?? []).map((d) => ({ value: String(d.id), label: d.name })),
    ];
  return [
    { value: "", label: t("home.hero.fields.type.value") },
    ...(search.value?.categories ?? []).map((c) => ({ value: c.value, label: c.label })),
  ];
}

// Placeholder for the destination field: a few of the destinations the API
// actually offers ("الرياض، العلا…"), so it can never name a city that isn't
// in the list; a generic prompt when the list is empty.
const destinationHint = computed(() => {
  const names = (search.value?.destinations ?? []).slice(0, 2).map((d) => d.name);
  return names.length
    ? `${names.join(locale.value === "en" ? ", " : "، ")}…`
    : t("home.hero.fields.destination.value");
});

function fieldHasValue(key: FieldKey) {
  return selected[key] !== "";
}

function fieldText(key: FieldKey) {
  const v = selected[key];
  switch (key) {
    case "destination":
      return listOptions("destination").find((o) => o.value === v && v)?.label
        ?? destinationHint.value;
    case "type":
      return listOptions("type").find((o) => o.value === v)?.label ?? t("home.hero.fields.type.value");
    case "date":
      return v ? formatDisplayDate(v, locale.value) : t("home.hero.fields.date.value");
    case "budget":
      return v
        ? t("home.hero.fields.budget.up_to", { price: money(Number(v)) })
        : t("home.hero.fields.budget.any");
  }
}

const openField = ref<FieldKey | null>(null);
function toggleField(key: FieldKey) {
  openField.value = openField.value === key ? null : key;
}
function choose(key: FieldKey, value: string) {
  selected[key] = value;
  openField.value = null;
}

// Close the open picker on any click outside the search card.
const formEl = ref<HTMLFormElement>();
function onDocClick(e: MouseEvent) {
  if (openField.value && formEl.value && !formEl.value.contains(e.target as Node)) openField.value = null;
}
onMounted(() => document.addEventListener("click", onDocClick));
onBeforeUnmount(() => document.removeEventListener("click", onDocClick));

function onSearch() {
  openField.value = null;
  const query: Record<string, string> = {};
  if (selected.destination) {
    query.city = selected.destination;
    const city = home.value?.planner?.destinations?.cities?.find((c) => String(c.id) === selected.destination);
    if (city) query.region = String(city.region_id);
  }
  if (selected.type) query.category = selected.type;
  if (selected.budget) query.price_max = selected.budget;
  if (selected.date) query.date = selected.date;
  navigateTo({ path: localePath("/tours"), query });
}

// Autoplay, disabled when the user prefers reduced motion.
const reduceMotion = ref(false);
onMounted(() => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduceMotion.value = mq.matches;
  const onChange = (e: MediaQueryListEvent) => (reduceMotion.value = e.matches);
  mq.addEventListener("change", onChange);
  onBeforeUnmount(() => mq.removeEventListener("change", onChange));
});
const autoplay = computed(() =>
  reduceMotion.value ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }
);
</script>

<style scoped>
/* Crossfade for EffectFade (swiper/css/effect-fade), scoped to this hero. */
:deep(.swiper-fade .swiper-slide) {
  pointer-events: none;
  transition-property: opacity;
}
:deep(.swiper-fade .swiper-slide-active) {
  pointer-events: auto;
}
/* Slow drift on the background: the incoming slide eases from a touch of zoom
   to rest while it holds; the outgoing one drifts back as it fades out, so
   there is never a snap. `scale` is compositor-only (no layout/paint). */
@media (prefers-reduced-motion: no-preference) {
  :deep(.swiper-slide img) {
    scale: 1.06;
    transition: scale 7s cubic-bezier(0.22, 1, 0.36, 1);
  }
  :deep(.swiper-slide-active img) {
    scale: 1;
  }
}
/* `swiper/css` ships `.swiper { position: relative }`, which overrides the
   `absolute inset-0` utilities on the slider and collapses it to 0×0 (so the
   images load but render at zero size). Re-assert absolute fill here — scoped
   `:deep` out-specifies the library rule. */
:deep(.swiper) {
  position: absolute;
  inset: 0;
}
:deep(.swiper),
:deep(.swiper-wrapper),
:deep(.swiper-slide) {
  height: 100%;
}
</style>
