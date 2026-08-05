<template>
  <section
    class="relative isolate -mt-16 w-full overflow-hidden text-white md:-mt-20"
    aria-labelledby="home-hero-title"
  >
    <!-- Background: an auto-playing, crossfading Swiper. The active slide IS the
         full-bleed background of the hero. -->
    <ClientOnly>
      <Swiper
        :modules="[SwiperAutoplay, SwiperEffectFade]"
        effect="fade"
        :fade-effect="{ crossFade: true }"
        :loop="true"
        :allow-touch-move="false"
        :autoplay="autoplay"
        :speed="1200"
        class="absolute inset-0 -z-20 h-full w-full"
        @swiper="onSwiper"
        @slide-change="onSlideChange"
      >
        <SwiperSlide v-for="(d, i) in destinations" :key="d.key" class="h-full w-full">
          <NuxtImg
            :src="d.img"
            :alt="t(`home.hero.slides.${d.key}.city`)"
            width="1536"
            height="1024"
            sizes="100vw"
            format="webp"
            quality="68"
            :preload="i === 0"
            :fetchpriority="i === 0 ? 'high' : 'auto'"
            :loading="i === 0 ? 'eager' : 'lazy'"
            class="absolute inset-0 h-full w-full object-cover object-center"
          />
        </SwiperSlide>
      </Swiper>

      <!-- SSR / no-JS fallback: first destination as a static background. -->
      <template #fallback>
        <NuxtImg
          :src="destinations[0].img"
          :alt="t(`home.hero.slides.${destinations[0].key}.city`)"
          width="1536"
          height="1024"
          sizes="100vw"
          format="webp"
          quality="68"
          preload
          fetchpriority="high"
          class="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
      </template>
    </ClientOnly>

    <!-- Warm brand multiply on top + contrast gradient on the bottom. -->
    <div
      aria-hidden="true"
      class="absolute inset-x-0 top-0 -z-10 h-[55%] bg-gradient-to-b from-accent-deep/70 via-black/15 to-transparent mix-blend-multiply"
    />
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
    />
    <!-- Frosted glass panel on the end side (mirrors the reference). -->
    <div
      aria-hidden="true"
      class="absolute inset-y-0 end-0 -z-10 hidden w-[42%] border-s border-white/15 bg-white/10 backdrop-blur-md lg:block"
    />

    <div
      class="relative z-10 mx-auto flex min-h-[100svh] max-w-container flex-col px-4 pb-8 pt-24 md:px-8 md:pt-28 lg:px-12"
    >
      <div class="grid flex-1 items-end gap-10 lg:grid-cols-12">
        <!-- Headline block — start side -->
        <Transition name="hero" mode="out-in">
          <div :key="active.key" class="min-w-0 pb-2 lg:col-span-6">
            <h1
              id="home-hero-title"
              class="font-extrabold uppercase leading-[0.95] tracking-tight [text-shadow:0_2px_28px_rgb(0_0_0/0.45)]"
            >
              <span class="block text-5xl sm:text-6xl lg:text-7xl xl:text-8xl">
                {{ t(`home.hero.slides.${active.key}.city`) }}
              </span>
              <span
                class="mt-2 block text-2xl font-bold sm:text-3xl lg:text-4xl"
              >
                {{ t(`home.hero.slides.${active.key}.country`) }}
              </span>
            </h1>

            <p class="mt-5 flex items-center gap-2 text-base font-semibold sm:text-lg">
              <AppIcon :path="mdiMapMarker" :size="20" class="shrink-0 text-primary" />
              {{ t("home.hero.kicker") }}
            </p>

            <NuxtLink
              :to="localePath('/register')"
              class="group mt-8 inline-flex items-center gap-2 rounded-surface border border-white/25 bg-white/15 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {{ t("home.hero.register") }}
              <AppIcon
                :path="mdiArrowRight"
                :size="18"
                class="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              />
            </NuxtLink>
          </div>
        </Transition>

        <!-- Destinations panel — end side -->
        <div class="min-w-0 lg:col-span-6">
          <h2
            class="mb-6 text-xl font-medium underline decoration-white/60 decoration-1 underline-offset-8 lg:text-end lg:text-2xl"
          >
            {{ t("home.hero.explore") }}
          </h2>

          <ul class="flex items-center justify-start gap-5 lg:justify-end">
            <li
              v-for="(d, n) in otherDestinations"
              :key="d.key"
              :class="n === 1 ? 'translate-y-6 sm:translate-y-8' : ''"
            >
              <article
                class="group relative overflow-hidden rounded-[28px] border-[6px] border-white/35 shadow-[0_20px_45px_-12px_rgb(0_0_0/0.6)] transition"
                :class="n === 0
                  ? 'h-[240px] w-[172px] sm:h-[300px] sm:w-[220px]'
                  : 'h-[210px] w-[152px] sm:h-[250px] sm:w-[188px]'"
              >
                <button
                  type="button"
                  class="absolute inset-0 z-[1] h-full w-full"
                  :aria-label="t(`home.hero.slides.${d.key}.city`)"
                  @click="goTo(d.index)"
                />
                <NuxtImg
                  :src="d.img"
                  :alt="t(`home.hero.slides.${d.key}.city`)"
                  width="1536"
                  height="1024"
                  sizes="220px"
                  format="webp"
                  quality="70"
                  loading="lazy"
                  class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15"
                />

                <button
                  type="button"
                  class="absolute end-3 top-3 z-[2] flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white ring-1 ring-white/30 backdrop-blur-sm transition hover:bg-black/45"
                  :aria-label="t('home.hero.save')"
                  :aria-pressed="!!saved[d.key]"
                  @click.stop="toggleSave(d.key)"
                >
                  <AppIcon :path="saved[d.key] ? mdiBookmark : mdiBookmarkOutline" :size="18" />
                </button>

                <div class="absolute inset-x-0 bottom-0 flex items-center gap-1.5 p-3.5">
                  <AppIcon :path="mdiMapMarker" :size="15" class="shrink-0 text-primary" />
                  <span class="truncate text-sm font-bold">
                    {{ t(`home.hero.slides.${d.key}.city`) }}, {{ t(`home.hero.slides.${d.key}.country`) }}
                  </span>
                </div>
              </article>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom pagination — numbered active bullet, line, dots, label. No arrows. -->
      <div class="mt-10 flex max-w-2xl items-center gap-4">
        <span
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-black"
        >
          {{ activeIndex + 1 }}
        </span>
        <span class="h-px flex-1 bg-white/40" aria-hidden="true" />
        <div class="flex items-center gap-3">
          <button
            v-for="(d, i) in destinations"
            :key="d.key"
            type="button"
            class="rounded-full transition-all"
            :class="i === activeIndex ? 'h-2.5 w-2.5 bg-white' : 'h-2.5 w-2.5 bg-white/40 hover:bg-white/70'"
            :aria-label="t(`home.hero.slides.${d.key}.city`)"
            :aria-current="i === activeIndex"
            @click="goTo(i)"
          />
        </div>
        <span class="text-sm font-semibold">{{ t("home.hero.destinations_label") }}</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  mdiArrowRight,
  mdiMapMarker,
  mdiBookmark,
  mdiBookmarkOutline,
} from "@mdi/js";
import { Autoplay as SwiperAutoplay, EffectFade as SwiperEffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";

const { t } = useI18n();
const localePath = useLocalePath();

const destinations = [
  { key: "riyadh", img: "/images/tours/riyadh.png" },
  { key: "cairo", img: "/images/tours/cairo.png" },
  { key: "kuwait", img: "/images/tours/kuwait.png" },
] as const;

const activeIndex = ref(0);
const active = computed(() => destinations[activeIndex.value]);

// The two upcoming destinations (relative to the active one) shown as cards.
const otherDestinations = computed(() =>
  [1, 2].map((offset) => {
    const index = (activeIndex.value + offset) % destinations.length;
    return { ...destinations[index], index };
  })
);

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

const saved = reactive<Record<string, boolean>>({});
function toggleSave(key: string) {
  saved[key] = !saved[key];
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
:deep(.swiper),
:deep(.swiper-wrapper),
:deep(.swiper-slide) {
  height: 100%;
}

/* Headline crossfade on slide change. */
.hero-enter-active,
.hero-leave-active {
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.hero-enter-from {
  opacity: 0;
  transform: translateY(14px);
}
.hero-leave-to {
  opacity: 0;
  transform: translateY(-14px);
}
@media (prefers-reduced-motion: reduce) {
  .hero-enter-active,
  .hero-leave-active {
    transition: none;
  }
}
</style>
