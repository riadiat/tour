<template>
  <ExhibitionDetailView v-if="exhibition" :exhibition="exhibition" />
</template>

<script setup lang="ts">
// Exhibition details (/exhibitions/[id]) — data from GET upcoming-event-tour/{id}.
// Unknown ids become a 404; other failures bubble up as an error page.
const route = useRoute();
const { t } = useI18n();

const id = String(route.params.id);
const { data: exhibition, error } = await useExhibitionDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Exhibition unavailable", fatal: true });
}
if (!exhibition.value) {
  throw createError({ statusCode: 404, statusMessage: "Exhibition not found", fatal: true });
}

useSeoMeta({
  title: () => t("exhibitions.detail.seo_title", { title: exhibition.value?.title ?? "" }),
  description: () => exhibition.value?.tagline || exhibition.value?.description.slice(0, 160) || "",
  ogTitle: () => exhibition.value?.title ?? "",
  ogDescription: () => exhibition.value?.tagline ?? "",
  ogImage: () => exhibition.value?.image || undefined,
  twitterCard: "summary_large_image",
});

// Event structured data, so search engines can show date and venue.
useHead(() => ({
  script: exhibition.value
    ? [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: exhibition.value.title,
            description: exhibition.value.description || undefined,
            image: exhibition.value.image || undefined,
            startDate: exhibition.value.startsAt || undefined,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: exhibition.value.venue || exhibition.value.city,
              address: { "@type": "PostalAddress", addressLocality: exhibition.value.city, addressCountry: "SA" },
            },
            offers: {
              "@type": "Offer",
              price: exhibition.value.price,
              priceCurrency: "SAR",
            },
          }),
        },
      ]
    : [],
}));
</script>
