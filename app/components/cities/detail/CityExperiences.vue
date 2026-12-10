<template>
  <section class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
      <CitySectionHeader
        :title="t('cities.experiences.title', { city: name })"
        :subtitle="t('cities.experiences.subtitle')"
      />

      <CityFilterChips v-model="selected" :filters="experiences.filters" class="mt-6" />

      <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="exp in visible" :key="exp.id">
          <PlaceCard
            :images="[exp.image]"
            :title="exp.title"
            :location="exp.location"
            :schedule="exp.schedule"
            :price="exp.price"
            :price-unit="t('place.per_person')"
            :currency="t('place.currency')"
            :type-label="t('place.badge_type_experience')"
            :detail-label="t('place.view_details')"
            :share-label="t('place.share')"
            :prev-label="t('place.prev_image')"
            :next-label="t('place.next_image')"
          />
        </li>
      </ul>

      <p v-if="!visible.length" class="mt-8 text-center text-fg-muted">
        {{ t("cities.empty") }}
      </p>

      <div class="mt-10 flex justify-center">
        <NuxtLink
          :to="localePath(`/cities/${cityId}/experiences`)"
          class="inline-flex items-center gap-2 rounded-control border border-primary-fill px-6 py-3 font-semibold text-primary-deep transition hover:bg-primary-fill hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {{ t("cities.experiences.more", { city: name }) }}
          <AppIcon :path="mdiArrowLeft" :size="18" class="ltr:rotate-180" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";
import type { CityDetail } from "~/composables/useCityDetail";

const props = defineProps<{ experiences: CityDetail["experiences"]; name: string }>();
const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const cityId = computed(() => String(route.params.id));

const selected = ref("all");

const visible = computed(() =>
  selected.value === "all"
    ? props.experiences.items
    : props.experiences.items.filter((i) => i.categoryKey === selected.value)
);
</script>
