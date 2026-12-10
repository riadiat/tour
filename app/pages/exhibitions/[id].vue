<template>
  <ExhibitionDetailView v-if="exhibition" :exhibition="exhibition" />
</template>

<script setup lang="ts">
// Exhibition details (/exhibitions/[id]) — data from GET upcoming-event-tour/{id}.
// Unknown ids become a 404; other failures bubble up as an error page.
const route = useRoute();
const { t, locale } = useI18n();

const id = String(route.params.id);
const { data: exhibition, error } = await useExhibitionDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Exhibition unavailable", fatal: true });
}
if (!exhibition.value) {
  throw createError({ statusCode: 404, statusMessage: "Exhibition not found", fatal: true });
}

const abs = useAbsoluteUrl();
const description = computed(
  () =>
    pickDescription([exhibition.value?.tagline, exhibition.value?.description], locale.value) ||
    (exhibition.value ? t("exhibitions.detail.seo_description", { title: exhibition.value.title, city: exhibition.value.city }) : "")
);

usePageSeo({
  title: () => exhibition.value?.title,
  // Mirrors <ExhibitionDetailView>'s <AppBreadcrumb>: Home → Exhibitions → this one.
  breadcrumbs: () =>
    exhibition.value ? [{ name: t("exhibitions.title"), path: "/exhibitions" }, { name: exhibition.value.title }] : null,
  description,
  image: () => exhibition.value?.image,
  imageAlt: () => exhibition.value?.title,
  contentText: () => exhibition.value?.title,
  // Event structured data, so search engines can show date and venue.
  jsonLd: () =>
    exhibition.value
      ? eventJsonLd(exhibition.value, { abs, url: abs(route.path)!, description: description.value })
      : null,
});
</script>
