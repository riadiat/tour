<template>
  <section class="bg-bg py-14 md:py-20" aria-labelledby="home-experiences-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL), "more"
           link on the end side (left in RTL). -->
      <div class="flex items-start justify-between gap-4">
        <div class="flex flex-col gap-2 text-start">
          <h2
            id="home-experiences-title"
            class="text-3xl font-bold capitalize text-fg md:text-4xl lg:text-[2.5rem]"
          >
            {{ t("home.experiences.title") }}
          </h2>
          <p class="text-lg text-fg-muted md:text-xl lg:text-2xl">
            {{ t("home.experiences.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath('/experiences')"
          class="mt-1 inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary transition hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <span>{{ t("home.experiences.more") }}</span>
          <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:rotate-180" />
        </NuxtLink>
      </div>

      <!-- Cards (reuses the shared PlaceCard: single type badge, no amenities,
           per-person price). -->
      <ul class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="exp in experiences" :key="exp.key">
          <PlaceCard
            v-bind="exp.props"
            :detail-label="t('place.view_details')"
            :share-label="t('place.share')"
            :prev-label="t('place.prev_image')"
            :next-label="t('place.next_image')"
            @share="onShare(exp)"
          />
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

// Structure/media in code; all copy localized. Swap for API data later without
// touching PlaceCard.
const SOURCE = [
  { key: "tunis", image: "/images/experiences/tunis.png" },
  { key: "cairo", image: "/images/experiences/cairo.png" },
  { key: "riyadh", image: "/images/experiences/riyadh.png" },
] as const;

const experiences = computed(() =>
  SOURCE.map((s) => ({
    key: s.key,
    props: {
      images: [s.image],
      title: t(`home.experiences.items.${s.key}.title`),
      location: t(`home.experiences.items.${s.key}.location`),
      schedule: t(`home.experiences.items.${s.key}.date`),
      price: "200",
      priceUnit: t("place.per_person"),
      currency: t("place.currency"),
      typeLabel: t("place.badge_type_experience"),
      to: localePath("/experiences"),
    },
  }))
);

function onShare(exp: { props: { title: string; to: string } }) {
  if (import.meta.client && navigator.share) {
    navigator.share({ title: exp.props.title, url: exp.props.to }).catch(() => {});
  }
}
</script>
