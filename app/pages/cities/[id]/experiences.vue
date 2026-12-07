<template>
  <CityExperiencesView v-if="data" :data="data" />
</template>

<script setup lang="ts">
// City experiences listing page (/cities/[id]/experiences). Live data from
// GET tours/regions/{id} + /experiences (see useCityExperiences). An unknown
// city is a 404; any other failure shows the error page.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { data, error } = await useCityExperiences(id);

if (error.value) {
  throw createError({ statusCode: 500, statusMessage: "Experiences unavailable", fatal: true });
}
if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: "City not found", fatal: true });
}

const city = computed(() => data.value?.name ?? "");

useSeoMeta({
  title: () => t("experiences.seo_title", { city: city.value }),
  description: () => t("experiences.seo_description", { city: city.value }),
  ogTitle: () => t("experiences.title_accent", { city: city.value }),
  ogDescription: () => t("experiences.subtitle", { city: city.value }),
});
</script>
