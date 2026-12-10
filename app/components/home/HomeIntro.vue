<template>
  <section
    class="relative isolate overflow-hidden bg-bg"
    aria-labelledby="home-intro-title"
  >
    <!-- Decorative accents scattered on the end side (left in RTL, right in
         LTR). Purely aesthetic; hidden on small screens. -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 hidden select-none lg:block"
    >
      <AppIcon
        v-for="(a, i) in accents"
        :key="i"
        :path="a.icon"
        :size="a.size"
        class="absolute"
        :class="a.class"
      />
    </div>

    <div class="mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <div
        class="flex flex-col-reverse items-center gap-12 lg:flex-row lg:items-center lg:justify-between lg:gap-16"
      >
        <!-- Image column — start side (right in RTL, left in LTR) -->
        <div
          class="relative flex w-full max-w-[420px] shrink-0 items-center justify-center lg:w-[42%]"
        >
          <!-- Soft teal blob behind the portrait (brand hue at 10% — reads
               correctly in both light and dark). -->
          <img
            src="/img/home/intro-blob.svg"
            alt=""
            aria-hidden="true"
            class="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
          />
          <NuxtImg
            src="/img/home/intro-portrait.png"
            :alt="t('home.intro.image_alt')"
            width="379"
            height="467"
            format="webp"
            loading="lazy"
            sizes="320px lg:379px"
            class="relative h-auto w-full max-w-[379px] object-contain"
          />
        </div>

        <!-- Text column — end side (left in RTL, right in LTR) -->
        <div
          class="flex w-full flex-col items-start gap-8 text-start lg:w-[52%]"
        >
          <h2
            id="home-intro-title"
            class="text-3xl font-extrabold capitalize leading-snug text-fg md:text-4xl lg:text-[40px]"
          >
            {{ t("home.intro.title") }}
          </h2>

          <div class="space-y-4 text-lg leading-loose text-fg-muted md:text-xl">
            <p>{{ t("home.intro.para1") }}</p>
            <p>{{ t("home.intro.para2") }}</p>
          </div>

          <NuxtLink
            :to="localePath('/about')"
            class="inline-flex items-center justify-center rounded-card bg-primary-fill px-8 py-4 text-lg font-semibold text-white shadow-card transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            {{ t("home.intro.cta") }}
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiStar, mdiCircle, mdiPlus, mdiClose } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

// Scattered flourishes echoing the Figma decoration. Positioned with logical
// `end-*` so they sit on the correct side in both RTL and LTR.
const accents = [
  { icon: mdiStar, size: 20, class: "top-[12%] end-[5%] rotate-[-12deg] text-primary/60" },
  { icon: mdiCircle, size: 9, class: "top-[26%] end-[13%] text-primary/25" },
  { icon: mdiPlus, size: 22, class: "top-[45%] end-[4%] text-primary/40" },
  { icon: mdiCircle, size: 7, class: "top-[64%] end-[10%] text-accent/40" },
  { icon: mdiStar, size: 15, class: "bottom-[15%] end-[6%] rotate-[8deg] text-primary/50" },
  { icon: mdiPlus, size: 14, class: "bottom-[28%] end-[15%] text-primary/30" },
  { icon: mdiClose, size: 12, class: "top-[52%] end-[19%] text-primary/25" },
];
</script>
