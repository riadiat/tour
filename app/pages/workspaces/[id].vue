<template>
  <WorkspaceDetailView v-if="place" :place="place" />
</template>

<script setup lang="ts">
// Place details (/workspaces/[id]) — data from GET workspaces/{id}. Unknown
// ids become a 404; other failures bubble up as an error page.
const route = useRoute();
const { t } = useI18n();

const id = String(route.params.id);
const { data: place, error } = await useWorkspaceDetail(id);

if (error.value) {
  throw createError({ statusCode: 503, statusMessage: "Place unavailable", fatal: true });
}
if (!place.value) {
  throw createError({ statusCode: 404, statusMessage: "Place not found", fatal: true });
}

const description = computed(() => place.value?.description.replace(/\s+/g, " ").trim().slice(0, 160) ?? "");

useSeoMeta({
  title: () => t("workspaces.detail.seo_title", { title: place.value?.title ?? "" }),
  description,
  ogTitle: () => place.value?.title ?? "",
  ogDescription: description,
  ogImage: () => place.value?.images[0] || undefined,
  twitterCard: "summary_large_image",
});

useHead(() => {
  const p = place.value;
  if (!p) return {};
  const price = p.priceDay || p.priceHour;
  return {
    script: [
      {
        type: "application/ld+json",
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.title,
          description: description.value || undefined,
          image: p.images[0] || undefined,
          ...(price
            ? {
                offers: {
                  "@type": "Offer",
                  price,
                  priceCurrency: "SAR",
                  availability: p.bookingStatus === "closed" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
                },
              }
            : {}),
          ...(p.rating.count && p.rating.average
            ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.average, ratingCount: p.rating.count, bestRating: 5 } }
            : {}),
        }),
      },
    ],
  };
});
</script>
