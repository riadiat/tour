<template>
  <ExhibitionDetailView
    v-if="experience"
    :exhibition="experience"
    :parent="{ label: t('experiences.breadcrumb_all'), to: '/experiences' }"
    :book-url="experience.bookUrl"
  />
</template>

<script setup lang="ts">
// Experience details (/experiences/[id]). Experiences are network exhibitions
// today, so this reads GET network/exhibitions/{id} and reuses the exhibition
// detail layout. Unknown or unpublished ids become a 404.
const route = useRoute();
const { t, locale } = useI18n();

const id = String(route.params.id);
const { data: experience, error } = await useExperienceDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Experience unavailable", fatal: true });
}
if (!experience.value) {
  throw createError({ statusCode: 404, statusMessage: "Experience not found", fatal: true });
}

const abs = useAbsoluteUrl();
const description = computed(
  () =>
    pickDescription([experience.value?.tagline, experience.value?.description], locale.value) ||
    (experience.value ? t("exhibitions.detail.seo_description", { title: experience.value.title, city: experience.value.city }) : "")
);

usePageSeo({
  title: () => experience.value?.title,
  // Mirrors <ExhibitionDetailView>'s <AppBreadcrumb> (parent = all experiences).
  breadcrumbs: () =>
    experience.value
      ? [{ name: t("experiences.breadcrumb_all"), path: "/experiences" }, { name: experience.value.title }]
      : null,
  description,
  image: () => experience.value?.image,
  imageAlt: () => experience.value?.title,
  contentText: () => experience.value?.title,
  jsonLd: () =>
    experience.value
      ? eventJsonLd(experience.value, { abs, url: abs(route.path)!, description: description.value })
      : null,
});
</script>
