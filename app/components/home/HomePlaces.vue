<template>
  <section class="bg-surface py-14 md:py-20" aria-labelledby="home-places-title">
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL), "more"
           link on the end side (left in RTL). -->
      <div class="flex items-start justify-between gap-4">
        <div class="flex flex-col gap-2 text-start">
          <h2
            id="home-places-title"
            class="text-3xl font-bold capitalize text-fg md:text-4xl lg:text-[2.5rem]"
          >
            {{ t("home.places.title") }}
          </h2>
          <p class="text-lg text-fg-muted md:text-xl lg:text-2xl">
            {{ t("home.places.subtitle") }}
          </p>
        </div>

        <NuxtLink
          :to="localePath('/workspaces')"
          class="mt-1 inline-flex shrink-0 items-center gap-1.5 font-semibold text-primary-deep transition hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <span>{{ t("home.places.more") }}</span>
          <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:rotate-180" />
        </NuxtLink>
      </div>

      <!-- Cards -->
      <ul class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="place in places" :key="place.key">
          <PlaceCard
            v-bind="place.props"
            :detail-label="t('place.view_details')"
            :share-label="t('place.share')"
            :prev-label="t('place.prev_image')"
            :next-label="t('place.next_image')"
            @share="onShare(place)"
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
const { number } = useMoney();

// Live places from GET workspaces. If the API is unreachable the section falls
// back to the localized sample cards (which point at the listing).
const { data: live } = useFeaturedWorkspaces(3);

const SAMPLE = [
  { key: "chalet", image: "/img/places/chalet.png" },
  { key: "resort", image: "/places/resort.png" },
  { key: "hotel", image: "/img/places/hotel.png" },
] as const;

const places = computed(() => {
  if (live.value?.length) {
    return live.value.map((w) => ({
      key: String(w.id),
      props: {
        images: w.images.slice(0, 5),
        title: w.title,
        location: w.location,
        price: w.price ? number(w.price) : undefined,
        priceUnit: t(`workspaces.per.${w.priceUnit}`),
        currency: t("place.currency"),
        typeLabel: w.type,
        statusLabel: w.available ? t("place.badge_status_available") : t("workspaces.closed"),
        amenities: w.amenities,
        to: localePath(`/workspaces/${w.id}`),
      },
    }));
  }
  return SAMPLE.map((s) => ({
    key: s.key,
    props: {
      images: [s.image],
      title: t(`home.places.items.${s.key}`),
      location: t("home.places.location"),
      schedule: t("home.places.schedule"),
      price: "500",
      priceUnit: t("place.per_night"),
      currency: t("place.currency"),
      typeLabel: t("place.badge_type_stay"),
      statusLabel: t("place.badge_status_available"),
      amenities: [
        t("home.places.amenities.prayer"),
        t("home.places.amenities.wifi"),
        t("home.places.amenities.screens"),
        t("home.places.amenities.ac"),
      ],
      to: localePath("/workspaces"),
    },
  }));
});

function onShare(place: { props: { title: string; to: string } }) {
  if (import.meta.client && navigator.share) {
    navigator.share({ title: place.props.title, url: new URL(place.props.to, location.origin).href }).catch(() => {});
  }
}
</script>
