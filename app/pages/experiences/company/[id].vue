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
const { t } = useI18n();

const id = String(route.params.id);
const { data: experience, error } = await useCompanyExperienceDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Experience unavailable", fatal: true });
}
if (!experience.value) {
  throw createError({ statusCode: 404, statusMessage: "Experience not found", fatal: true });
}

const description = computed(() => experience.value?.description.replace(/\s+/g, " ").slice(0, 160) ?? "");

useSeoMeta({
  title: () => t("exhibitions.detail.seo_title", { title: experience.value?.title ?? "" }),
  description,
  ogTitle: () => experience.value?.title ?? "",
  ogDescription: description,
  ogImage: () => experience.value?.image || undefined,
  twitterCard: "summary_large_image",
});
</script>
