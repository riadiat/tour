<template>
  <ExhibitionDetailView
    v-if="experience"
    :exhibition="experience"
    :parent="{ label: t('experiences.breadcrumb_all'), to: '/experiences' }"
  />
</template>

<script setup lang="ts">
// A company experience (/experiences/company/[id]) — cards with
// `kind: "experience"` link here. Data from GET tours/experiences/{id}
// (useCompanyExperienceDetail), shown in the shared event layout. A draft, or
// an experience whose company is no longer approved, answers 404.
const route = useRoute();
const { t, locale } = useI18n();

const id = String(route.params.id);
const { data: experience, error } = await useCompanyExperienceDetail(id);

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
