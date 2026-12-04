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
      <!-- Headline cluster — hugs the start side (right in RTL) -->
      <div class="flex flex-col items-start gap-5 text-start">
        <span
          class="inline-flex items-center rounded-full bg-accent-deep px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm"
        >
          {{ t("home.hero.badge") }}
        </span>

        <h1
          id="home-hero-title"
          class="font-bold leading-[1.3] [text-shadow:0_2px_24px_rgb(0_0_0/0.45)]"
        >
          <span class="block text-3xl sm:text-4xl lg:text-5xl xl:text-[52px]">
            {{ t("home.hero.title_line1") }}
          </span>
          <span class="mt-1 block text-3xl sm:text-4xl lg:text-5xl xl:text-[52px]">
            {{ t("home.hero.title_line2") }}
          </span>
        </h1>

        <p class="max-w-[640px] text-base leading-[1.7] text-white/90 sm:text-lg lg:text-xl">
          {{ t("home.hero.subtitle") }}
        </p>

        <!-- Stats — read right→left in RTL: rating, travelers, guides, destinations -->
        <div class="mt-3 flex flex-wrap items-end gap-x-8 gap-y-4 sm:gap-x-12">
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
      <div class="mt-auto pt-10">
        <!-- Category tabs — the active one connects to the white search card -->
        <div class="flex items-end gap-1.5">
          <button
            v-for="tb in tabs"
            :key="tb"
            type="button"
            class="flex flex-col items-start rounded-t-[14px] px-4 pb-3 pt-2.5 text-start transition sm:px-5"
            :class="activeTab === tb
              ? 'bg-white text-primary-deep'
              : 'bg-primary-darkest/55 text-white backdrop-blur-sm hover:bg-primary-darkest/70'"
            :aria-pressed="activeTab === tb"
            @click="activeTab = tb"
          >
            <span class="text-base font-bold sm:text-[17px]">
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

        <!-- Search card (floating white panel). Fields are presentational for now;
             the submit CTA is wired in onSearch once a results page exists. -->
        <form
          class="flex flex-col gap-2 rounded-b-[20px] rounded-se-[20px] bg-white p-2.5 shadow-[0_12px_40px_0_rgba(0,0,0,0.18)] lg:flex-row lg:items-center lg:p-3"
          @submit.prevent="onSearch"
        >
          <div class="flex flex-1 flex-col lg:flex-row lg:items-center">
            <template v-for="(f, i) in fields" :key="f.key">
              <button
                type="button"
                class="flex flex-col items-start gap-1 px-4 py-2.5 text-start lg:px-6"
                :class="f.wide ? 'lg:min-w-[240px]' : 'lg:min-w-[150px]'"
              >
                <span class="text-[13px] font-semibold text-primary-deep">
                  {{ t(`home.hero.fields.${f.key}.label`) }}
                </span>
                <span class="text-[15px] font-medium text-[#4a5565] sm:text-base">
                  {{ t(`home.hero.fields.${f.key}.value`) }}
                </span>
              </button>
              <span
                v-if="i < fields.length - 1"
                aria-hidden="true"
                class="h-px w-full bg-[#e5e7eb] lg:h-11 lg:w-px"
              />
            </template>
          </div>

          <button
            type="submit"
            class="flex items-center justify-center gap-2 rounded-[14px] bg-primary px-6 py-3.5 text-base font-bold text-white shadow-glow-teal transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 lg:px-9"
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
                  class="h-2.5 rounded-full transition-all"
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
import { mdiMagnify, mdiMapMarker, mdiStar, mdiArrowRight } from "@mdi/js";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay as SwiperAutoplay, EffectFade as SwiperEffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";

const { t, locale } = useI18n();
const localePath = useLocalePath();

// Live hero from GET /api/v1/tours/home (`hero`): rotating slides + headline
// stats. Falls back to the local Saudi-landmark set / sample figures when the
// endpoint is unavailable.
const { data: home } = useToursHome();

// Six Saudi landmarks — images live in app/assets/images/hero, served at /hero.
const LOCAL_SLIDES = [
  { key: "riyadh", img: "/hero/riyadh.png" },
  { key: "alula", img: "/hero/alula.png" },
  { key: "hegra", img: "/hero/hegra.png" },
  { key: "diriyah", img: "/hero/diriyah.png" },
  { key: "jeddah", img: "/hero/jeddah.png" },
  { key: "abha", img: "/hero/abha.png" },
] as const;

const slides = computed(() => {
  const api = home.value?.hero?.slides;
  if (api?.length) {
    return api.map((s, i) => ({
      key: `api-${i}`,
      img: s.image,
      caption: s.caption || s.title || "",
    }));
  }
  return LOCAL_SLIDES.map((s) => ({
    key: s.key,
    img: s.img,
    caption: t(`home.hero.slides.${s.key}`),
  }));
});

// Ordered so RTL reads right→left as rating, travelers, guides, destinations.
// A `null` stat from the API is dropped entirely ("null = hide the element").
const stats = computed(() => {
  const s = home.value?.hero?.stats;
  const fmt = (n: number) => n.toLocaleString(locale.value === "en" ? "en-US" : "ar-SA");
  if (s) {
    const out: { key: string; value: string; star?: boolean; label: string }[] = [];
    if (s.rating != null)
      out.push({ key: "rating", value: String(s.rating), star: true, label: t("home.hero.stats.rating") });
    if (s.travelers != null)
      out.push({ key: "travelers", value: fmt(s.travelers), label: t("home.hero.stats.travelers") });
    if (s.guides != null)
      out.push({ key: "guides", value: fmt(s.guides), label: t("home.hero.stats.guides") });
    if (s.destinations != null)
      out.push({ key: "destinations", value: fmt(s.destinations), label: t("home.hero.stats.destinations") });
    if (out.length) return out;
  }
  return [
    { key: "rating", value: "4.8", star: true, label: t("home.hero.stats.rating") },
    { key: "travelers", value: "+1,200", label: t("home.hero.stats.travelers") },
    { key: "guides", value: "32", label: t("home.hero.stats.guides") },
    { key: "destinations", value: "14", label: t("home.hero.stats.destinations") },
  ];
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

function onSearch() {
  // The collection performs the actual search on the tours listing page; the
  // hero fields pre-seed its filters later. For now, take the user there.
  navigateTo(localePath("/tours"));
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
