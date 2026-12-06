<template>
  <CityExperiencesView :data="data" />
</template>

<script setup lang="ts">
// City experiences listing page (/cities/[id]/experiences). A thin composition
// point — all layout and sections live in <CityExperiencesView>, mirroring
// app/pages/cities/[id]/index.vue. The id drives the (currently sample) data
// from useCityExperiences(); swapping in a live fetch later is a drop-in change.
const route = useRoute();
const { t } = useI18n();

const id = computed(() => String(route.params.id));
const { data } = useCityExperiences(id.value);

useSeoMeta({
  title: () => t("experiences.seo_title", { city: data.value.name }),
  description: () => t("experiences.seo_description", { city: data.value.name }),
  ogTitle: () => t("experiences.title_accent", { city: data.value.name }),
  ogDescription: () => t("experiences.subtitle", { city: data.value.name }),
});
</script>
