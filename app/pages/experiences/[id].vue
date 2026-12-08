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
const { t } = useI18n();

const id = String(route.params.id);
const { data: experience, error } = await useExperienceDetail(id);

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

useHead(() => {
  const e = experience.value;
  if (!e) return {};
  return {
    script: [
      {
        type: "application/ld+json",
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Event",
          name: e.title,
          description: description.value || undefined,
          image: e.image || undefined,
          startDate: e.startsAt || undefined,
          endDate: e.endsAt || undefined,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: e.venue || e.city || undefined,
            address: { "@type": "PostalAddress", addressLocality: e.city || undefined, addressCountry: "SA" },
          },
          organizer: e.organizer ? { "@type": "Organization", name: e.organizer.name } : undefined,
          offers: { "@type": "Offer", price: e.price, priceCurrency: "SAR", url: e.bookUrl },
        }),
      },
    ],
  };
});
</script>
