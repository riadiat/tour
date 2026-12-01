<template>
  <!-- Testimonials carousel — ported 1:1 from the reference SCSS/Vuetify version
       to Tailwind + swiper/vue. Same breakpoints (599/959/1279px), centered
       slides, faded/scaled neighbours and a scaled-up active card. Logical
       utilities + mdi paths keep it correct in RTL (default) and LTR. -->
  <section class="overflow-hidden py-8 min-[600px]:py-12 min-[960px]:py-[100px]" aria-labelledby="testimonials-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + prev/next arrows -->
      <div class="mb-6 flex items-center justify-between min-[600px]:mb-10">
        <h2
          id="testimonials-title"
          class="text-2xl font-bold leading-[40px] text-fg min-[600px]:text-[2rem] min-[600px]:leading-[56px]"
        >
          {{ t("home.testimonials.title") }}
        </h2>

        <div class="flex items-center gap-3 min-[600px]:gap-4">
          <button
            type="button"
            class="group flex size-11 items-center justify-center rounded-full border-2 border-accent-deep bg-transparent shadow-card transition-colors duration-200 hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-deep focus-visible:ring-offset-2 focus-visible:ring-offset-bg min-[600px]:size-12"
            :aria-label="t('home.testimonials.prev')"
            @click="swiperInstance?.slidePrev()"
          >
            <AppIcon :path="mdiArrowRight" :size="24" class="text-accent-deep transition-colors group-hover:text-white" />
          </button>
          <button
            type="button"
            class="group flex size-11 items-center justify-center rounded-full border-2 border-accent-deep bg-transparent shadow-card transition-colors duration-200 hover:bg-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-deep focus-visible:ring-offset-2 focus-visible:ring-offset-bg min-[600px]:size-12"
            :aria-label="t('home.testimonials.next')"
            @click="swiperInstance?.slideNext()"
          >
            <AppIcon :path="mdiArrowLeft" :size="24" class="text-accent-deep transition-colors group-hover:text-white" />
          </button>
        </div>
      </div>

      <!-- Carousel -->
      <div class="testimonials-carousel">
        <Swiper
          :modules="[SwiperAutoplay]"
          :slides-per-view="1"
          :space-between="24"
          :loop="true"
          :centered-slides="true"
          :autoplay="autoplay"
          :breakpoints="breakpoints"
          @swiper="onSwiper"
        >
          <SwiperSlide v-for="item in testimonials" :key="item.id">
            <template #default="{ isActive } = {}">
              <article
                class="flex w-full flex-col gap-4 rounded-2xl bg-surface p-6 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_0_6px_rgba(0,0,0,0.07)] transition-all duration-[400ms] ease-out min-[600px]:rounded-[20px] min-[600px]:p-8"
                :class="isActive
                  ? 'z-[2] scale-100 opacity-100 min-[960px]:scale-[1.08]'
                  : 'scale-90 opacity-40'"
              >
                <p class="m-0 break-words text-start text-sm font-normal leading-[26px] text-fg min-[600px]:text-base min-[600px]:leading-[28px]" dir="auto">
                  {{ item.text }}
                </p>

                <div class="flex items-center justify-between pt-4">
                  <div class="flex items-center gap-4">
                    <span
                      class="block shrink-0 overflow-hidden rounded-full bg-surface-muted transition-all duration-[400ms]"
                      :class="isActive ? 'size-12 min-[960px]:size-[60px]' : 'size-12'"
                    >
                      <NuxtImg
                        :src="item.image"
                        :alt="item.name"
                        width="60"
                        height="60"
                        loading="lazy"
                        class="h-full w-full object-cover"
                      />
                    </span>
                    <div class="flex flex-col">
                      <p class="m-0 text-base font-normal leading-[28px] text-fg">{{ item.name }}</p>
                      <p class="m-0 text-sm font-normal leading-6 text-fg-muted">{{ item.job }}</p>
                    </div>
                  </div>

                  <div class="flex items-center gap-0.5 text-warning">
                    <AppIcon
                      v-for="n in 5"
                      :key="n"
                      :path="mdiStar"
                      :size="isActive ? 20 : 16"
                    />
                  </div>
                </div>
              </article>
            </template>
          </SwiperSlide>
        </Swiper>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft, mdiArrowRight, mdiStar } from "@mdi/js";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay as SwiperAutoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";

const { t, locale } = useI18n();

// Keep the swiper instance out of the deep reactive proxy (it holds DOM nodes).
const swiperInstance = shallowRef<SwiperType>();
function onSwiper(swiper: SwiperType) {
  swiperInstance.value = swiper;
}

// Same responsive slide counts as the reference.
const breakpoints = {
  600: { slidesPerView: 1.6, spaceBetween: 24 },
  960: { slidesPerView: 2.2, spaceBetween: 32 },
  1280: { slidesPerView: 2.6, spaceBetween: 40 },
};

// Respect the OS "reduce motion" setting without pulling in @vueuse/core.
const reduceMotion = ref(false);
onMounted(() => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduceMotion.value = mq.matches;
  const onChange = (e: MediaQueryListEvent) => (reduceMotion.value = e.matches);
  mq.addEventListener("change", onChange);
  onBeforeUnmount(() => mq.removeEventListener("change", onChange));
});

const autoplay = computed(() =>
  reduceMotion.value ? false : { delay: 5000, disableOnInteraction: false }
);

// Live testimonials from GET /api/v1/tours/home (`testimonials`), falling back
// to the localized sample content when the endpoint is unavailable.
const { data: home } = useToursHome();

const testimonials = computed(() => {
  const api = home.value?.testimonials;
  if (api?.length) {
    return api.map((item, i) => ({
      id: i + 1,
      image: item.image,
      name: item.name,
      job: item.role ?? "",
      text: item.text,
    }));
  }

  const ar = locale.value === "ar";
  return [
    {
      id: 1,
      image: "/guides/guide-1.png",
      name: ar ? "فرح الدمرداش" : "Farah El-Damardash",
      job: ar ? "رائدة أعمال" : "Entrepreneur",
      text: t("home.testimonials.items.1"),
    },
    {
      id: 2,
      image: "/guides/guide-2.jpg",
      name: ar ? "رهف مطر" : "Rahaf Matar",
      job: ar ? "مصممة منتجات" : "Product designer",
      text: t("home.testimonials.items.2"),
    },
    {
      id: 3,
      image: "/guides/guide-3.jpg",
      name: ar ? "سارة العتيبي" : "Sara Al-Otaibi",
      job: ar ? "مديرة تسويق" : "Marketing manager",
      text: t("home.testimonials.items.3"),
    },
    {
      id: 4,
      image: "/guides/guide-4.png",
      name: ar ? "لمياء الحربي" : "Lamia Al-Harbi",
      job: ar ? "مؤسِّسة شركة ناشئة" : "Startup founder",
      text: t("home.testimonials.items.4"),
    },
  ];
});
</script>

<style scoped>
/* Match the reference swiper paddings so the scaled active card has room to
   breathe and neighbours aren't clipped. */
.testimonials-carousel :deep(.swiper) {
  overflow: hidden;
  padding: 40px 0;
}
.testimonials-carousel :deep(.swiper-slide) {
  height: auto;
  display: flex;
  align-items: center;
}

@media (prefers-reduced-motion: reduce) {
  .testimonials-carousel :deep(.swiper-slide) article {
    transition: none !important;
  }
}
</style>
