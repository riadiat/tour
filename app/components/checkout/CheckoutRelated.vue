<template>
  <!-- "Continue your trip" cross-sell: tours in the booked tour's city
       (`city_tours` from GET tours/{id}/related). Hidden when there are none. -->
  <section v-if="items.length" class="flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h2 class="text-2xl font-bold text-fg sm:text-[26px]">
          {{ cityName ? t("checkout.confirmed.related.title_city", { city: cityName }) : t("checkout.confirmed.related.title") }}
        </h2>
        <p class="text-ui text-fg-muted">{{ t("checkout.confirmed.related.subtitle") }}</p>
      </div>
      <NuxtLink
        :to="viewAllLink"
        class="text-ui font-semibold text-primary-deep hover:underline"
      >
        {{ t("checkout.confirmed.related.view_all") }}
      </NuxtLink>
    </div>

    <ul class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <li
        v-for="item in items"
        :key="item.id"
        class="flex flex-col overflow-hidden rounded-card border border-border bg-surface"
      >
        <NuxtLink :to="item.to" tabindex="-1" aria-hidden="true">
          <NuxtImg
            :src="item.image"
            :alt="item.title"
            width="300"
            height="200"
            format="webp"
            loading="lazy"
            class="h-[200px] w-full object-cover"
          />
        </NuxtLink>
        <div class="flex flex-1 flex-col gap-2 p-4">
          <p v-if="item.meta" class="text-meta text-fg-muted">{{ item.meta }}</p>
          <NuxtLink :to="item.to" class="text-lg font-bold text-fg hover:text-primary-deep">
            {{ item.title }}
          </NuxtLink>
          <div class="mt-auto flex items-center justify-between gap-3 pt-1">
            <p v-if="item.price" class="text-base font-bold text-primary-deep">{{ item.price }}</p>
            <NuxtLink
              :to="item.to"
              class="ms-auto rounded-tile bg-primary-fill px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-fill-hover"
            >
              {{ t("checkout.confirmed.related.book") }}
            </NuxtLink>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ tourId: number | string }>();

const { t } = useI18n();
const localePath = useLocalePath();

const { data: related } = useTourRelated(String(props.tourId));

const cityName = computed(() => related.value?.city?.name ?? "");
const viewAllLink = computed(() => {
  const id = related.value?.city?.id;
  return localePath(id ? { path: "/tours", query: { city: String(id) } } : "/tours");
});

const items = computed(() =>
  (related.value?.city_tours ?? [])
    .filter((tour) => String(tour.id) !== String(props.tourId))
    .slice(0, 4)
    .map((tour) => ({
      id: tour.id,
      to: localePath(`/tours/${tour.id}`),
      title: tour.title,
      image: tour.image,
      meta: [tour.duration, tour.location].filter(Boolean).join(" · "),
      price:
        tour.price != null && Number(tour.price) > 0
          ? t("checkout.confirmed.related.from_price", {
              price: formatMoney(tour.price, t("tours.currency")),
            })
          : "",
    }))
);
</script>
