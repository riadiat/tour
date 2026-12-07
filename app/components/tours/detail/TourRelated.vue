<template>
  <div v-if="related">
    <!-- Top guides in the tour's city -->
    <section
      v-if="guides.length"
      class="bg-bg"
      aria-labelledby="tour-related-guides"
    >
      <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
        <h2 id="tour-related-guides" :class="titleClass">
          {{ heading("guides") }}
        </h2>
        <div class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <GuideCard
            v-for="guide in guides"
            :key="guide.id"
            :guide="guide"
            :to="`/guides/${guide.id}`"
          />
        </div>
      </div>
    </section>

    <!-- Hosting & accommodation places linked to the tour -->
    <section
      v-if="accommodations.length"
      class="bg-surface"
      aria-labelledby="tour-related-stays"
    >
      <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
        <h2 id="tour-related-stays" :class="titleClass">
          {{ t("tours.detail.related.accommodations") }}
        </h2>
        <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="place in accommodations" :key="place.id" class="min-w-0">
            <PlaceCard
              v-bind="place.props"
              :detail-label="t('place.view_details')"
              :share-label="t('place.share')"
              :prev-label="t('place.prev_image')"
              :next-label="t('place.next_image')"
            />
          </li>
        </ul>
      </div>
    </section>

    <!-- Other upcoming tours in the same city -->
    <section
      v-if="cityTours.length"
      class="bg-bg"
      aria-labelledby="tour-related-tours"
    >
      <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
        <h2 id="tour-related-tours" :class="titleClass">
          {{ heading("tours") }}
        </h2>
        <ul class="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="tour in cityTours" :key="tour.key" class="min-w-0">
            <TourScheduleCard v-bind="tour.props" />
          </li>
        </ul>
      </div>
    </section>

    <!-- Exhibitions running or upcoming in the city -->
    <section
      v-if="exhibitions.length"
      class="bg-surface"
      aria-labelledby="tour-related-exhibitions"
    >
      <div class="mx-auto max-w-container px-4 py-12 md:px-8 md:py-16">
        <h2 id="tour-related-exhibitions" :class="titleClass">
          {{ heading("exhibitions") }}
        </h2>
        <div class="mt-8 grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-4">
          <ExhibitionCard v-for="item in exhibitions" :key="item.id" :exhibition="item" />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type {
  ApiExhibitionCard,
  ApiWorkspaceCard,
  Exhibition,
  Labeled,
  TourCardData,
  TourGuide,
} from "~/types";

const props = defineProps<{ tourId: string }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();

const { data: related } = useTourRelated(props.tourId);

const titleClass =
  "text-2xl font-bold capitalize leading-tight text-fg md:text-3xl lg:text-[40px]";

/** "Top guides in Riyadh" — falls back to the city-less title when unknown. */
function heading(key: "guides" | "tours" | "exhibitions") {
  const city = related.value?.city?.name;
  return city
    ? t(`tours.detail.related.${key}_in`, { city })
    : t(`tours.detail.related.${key}`);
}

const labelOf = (v?: string | Labeled | null) =>
  !v ? "" : typeof v === "string" ? v : v.label;
const cityOf = (v?: string | { name: string } | null) =>
  !v ? "" : typeof v === "string" ? v : v.name;

function formatDate(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale.value === "en" ? "en-US" : "ar-SA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

const guides = computed<TourGuide[]>(() =>
  (related.value?.guides ?? []).map((g) => ({
    id: g.id,
    name: g.name,
    role: g.title || t("home.guides.role"),
    city: g.city ?? "",
    image: g.photo || "",
    rating: g.rating ?? null,
  }))
);

const accommodations = computed(() =>
  (related.value?.accommodations ?? []).map((w: ApiWorkspaceCard) => {
    const gallery = (w.images ?? [])
      .map((i) => (typeof i === "string" ? i : i?.image))
      .filter(Boolean) as string[];
    const images = gallery.length ? gallery : [w.image || "/places/hotel.png"];
    return {
      id: w.id,
      props: {
        images,
        title: w.name || w.title || "",
        location: placeLabel(w.location, w.address, cityOf(w.city)),
        price: w.price != null && w.price !== "" ? String(w.price) : undefined,
        priceUnit: t("place.per_night"),
        currency: t("place.currency"),
        typeLabel: labelOf(w.type) || t("place.badge_type_stay"),
        amenities: (w.services ?? [])
          .map((s) => (typeof s === "string" ? s : s?.name))
          .filter(Boolean) as string[],
      },
    };
  })
);

const cityTours = computed(() =>
  (related.value?.city_tours ?? []).map((tour: TourCardData) => {
    const online = tour.attendance?.value === "online";
    return {
      key: tour.id,
      props: {
        image: tour.image,
        title: tour.title,
        subtitle: tour.subtitle ?? undefined,
        badge: tour.attendance?.label ?? "",
        badgeTone: (online ? "online" : "inperson") as "online" | "inperson",
        date: formatDate(tour.date_from),
        location: tour.location ?? "",
        durationLabel: tour.duration ?? "",
        description: tour.description ?? "",
        price: Number(tour.price) || 0,
        to: localePath(`/tours/${tour.id}`),
      },
    };
  })
);

const exhibitions = computed<Exhibition[]>(() =>
  (related.value?.exhibitions ?? []).map((e: ApiExhibitionCard) => ({
    id: e.id,
    title: e.title || e.name || "",
    category: labelOf(e.category) || labelOf(e.type) || String(e.categoryName ?? ""),
    description: e.description || e.desc || e.bio || "",
    city: placeLabel(e.address, e.location, cityOf(e.city)),
    image: e.image || "/exhibitions/exhibition-1.jpg",
    price: Number(e.price) || 0,
  }))
);
</script>
