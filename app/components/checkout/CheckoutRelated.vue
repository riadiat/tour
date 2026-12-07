<template>
  <!-- "Experiences nearby" cross-sell: tours in the booked tour's city
       (`city_tours` from GET tours/{id}/related). Hidden when there are none. -->
  <div v-if="items.length" class="rounded-card border border-border bg-surface p-6 shadow-card">
    <h2 class="text-lg font-bold text-fg">{{ t("checkout.confirmed.related.title") }}</h2>
    <p class="mt-0.5 text-sm text-fg-muted">{{ t("checkout.confirmed.related.subtitle") }}</p>

    <ul class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <li v-for="item in items" :key="item.id">
        <NuxtLink :to="localePath(`/tours/${item.id}`)" class="flex flex-col gap-1.5">
          <NuxtImg
            :src="item.image"
            :alt="item.title"
            width="220"
            height="90"
            format="webp"
            loading="lazy"
            class="h-[90px] w-full rounded-surface object-cover"
          />
          <p class="text-[13px] font-bold text-fg">{{ item.title }}</p>
          <p v-if="item.price" class="text-xs text-fg-muted">{{ item.price }}</p>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ tourId: number | string }>();

const { t } = useI18n();
const localePath = useLocalePath();

const { data: related } = useTourRelated(String(props.tourId));

const items = computed(() =>
  (related.value?.city_tours ?? [])
    .filter((tour) => String(tour.id) !== String(props.tourId))
    .slice(0, 3)
    .map((tour) => ({
      id: tour.id,
      title: tour.title,
      image: tour.image,
      price:
        tour.price != null
          ? `${Number(tour.price).toLocaleString("en-US")} ${t("tours.currency")} / ${t("tours.per_person")}`
          : "",
    }))
);
</script>
