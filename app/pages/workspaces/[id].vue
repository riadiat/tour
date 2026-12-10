<template>
  <WorkspaceDetailView v-if="place" :place="place" />
</template>

<script setup lang="ts">
// Place details (/workspaces/[id]) — data from GET workspaces/{id}. Unknown
// ids become a 404; other failures bubble up as an error page.
const route = useRoute();
const { t, locale } = useI18n();

const id = String(route.params.id);
const { data: place, error } = await useWorkspaceDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Place unavailable", fatal: true });
}
if (!place.value) {
  throw createError({ statusCode: 404, statusMessage: "Place not found", fatal: true });
}

const abs = useAbsoluteUrl();
const description = computed(
  () =>
    pickDescription([place.value?.description], locale.value) ||
    (place.value ? t("workspaces.detail.seo_description", { title: place.value.title, location: place.value.location }) : "")
);

usePageSeo({
  title: () => (place.value ? t("workspaces.detail.seo_title", { title: place.value.title }) : ""),
  // Mirrors <WorkspaceDetailView>'s <AppBreadcrumb>: Home → Places → this one.
  breadcrumbs: () => (place.value ? [{ name: t("workspaces.title"), path: "/workspaces" }, { name: place.value.title }] : null),
  description,
  image: () => place.value?.images[0],
  imageAlt: () => place.value?.title,
  contentText: () => place.value?.title,
  // A bookable space: Place with the location, amenities and the ratings the
  // page shows (Product would claim it's a physical good).
  jsonLd: () => {
    const p = place.value;
    if (!p) return null;
    return compactJsonLd({
      "@type": "Place",
      name: p.title,
      description: description.value,
      image: p.images.slice(0, 5).map((src) => abs(src)),
      url: abs(route.path),
      address: p.location ? { "@type": "PostalAddress", addressLocality: p.location, addressCountry: "SA" } : undefined,
      geo: p.coords ? { "@type": "GeoCoordinates", latitude: p.coords.lat, longitude: p.coords.lng } : undefined,
      maximumAttendeeCapacity: p.seats || undefined,
      amenityFeature: p.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
      aggregateRating:
        p.rating.count && p.rating.average
          ? { "@type": "AggregateRating", ratingValue: p.rating.average, ratingCount: p.rating.count, bestRating: 5 }
          : undefined,
    });
  },
});
</script>
