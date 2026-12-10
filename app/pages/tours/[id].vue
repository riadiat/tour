<template>
  <TourDetailView v-if="tour" :tour="tour" />
</template>

<script setup lang="ts">
// Tour details page (/tours/[id]). A thin composition point — all layout and
// sections live in <TourDetailView>. Data comes from GET tours/{id}; a tour
// that can't be loaded becomes a 404.
const route = useRoute();
const { t, locale } = useI18n();

const id = computed(() => String(route.params.id));
const { tour, ready } = useTourDetail(id.value);
await ready;

if (!tour.value) {
  throw createError({ statusCode: 404, statusMessage: "Tour not found", fatal: true });
}

const abs = useAbsoluteUrl();
const url = computed(() => abs(route.path));

usePageSeo({
  title: () => (tour.value ? t("tours.detail.seo_title", { title: tour.value.title }) : ""),
  description: () => [tour.value?.about, tour.value?.subtitle],
  fallbackDescription: () => (tour.value ? t("tours.detail.seo_description", { title: tour.value.title }) : ""),
  image: () => tour.value?.gallery[0],
  imageAlt: () => tour.value?.title,
  contentText: () => tour.value?.title,
  // Mirrors the visible trail in <TourDetailView>: Tours → this tour.
  breadcrumbs: () => (tour.value ? [{ name: t("tours.title"), path: "/tours" }, { name: tour.value.title }] : null),
  jsonLd: () => {
    const x = tour.value;
    if (!x) return null;
    return compactJsonLd({
      "@type": "TouristTrip",
      name: x.title,
      description: pickDescription([x.about, x.subtitle], locale.value, 500) || undefined,
      image: x.gallery.slice(0, 5).map((src) => abs(src)),
      url: url.value,
      // The stops the itinerary section lists.
      itinerary: x.stops.length
        ? {
            "@type": "ItemList",
            itemListElement: x.stops.map((stop, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: compactJsonLd({ "@type": "TouristAttraction", name: stop.title, address: stop.area || undefined }),
            })),
          }
        : undefined,
      offers:
        x.price > 0
          ? compactJsonLd({
              "@type": "Offer",
              price: x.price,
              priceCurrency: "SAR",
              url: url.value,
              availability: !x.dates.length
                ? undefined
                : x.dates.some((d) => d.remaining == null || d.remaining > 0)
                  ? "https://schema.org/InStock"
                  : "https://schema.org/SoldOut",
            })
          : undefined,
    });
  },
});
</script>
