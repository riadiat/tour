<template>
  <div class="bg-bg">
    <div
      class="mx-auto flex max-w-[740px] flex-col items-center gap-5 px-4 py-14 text-center md:py-[72px]"
    >
      <!-- Success badge -->
      <div
        class="flex size-24 items-center justify-center rounded-full bg-primary/10 text-primary-deep"
      >
        <AppIcon :path="mdiCheck" :size="44" />
      </div>

      <h1 class="text-3xl font-bold text-primary-darkest dark:text-fg md:text-4xl">
        {{ t("cities.guide.success.title") }}
      </h1>

      <p class="max-w-xl text-base leading-relaxed text-fg-muted md:text-lead">
        {{ t("cities.guide.success.subtitle") }}
      </p>

      <!-- Order card: cover (start) · details · download actions (end) -->
      <div
        class="flex w-full flex-col items-center gap-5 rounded-card border border-border bg-surface p-5 text-start sm:flex-row"
      >
        <div class="h-[120px] w-[90px] shrink-0 rounded-lg bg-primary-darkest" />

        <div class="flex min-w-0 flex-1 flex-col gap-1 text-center sm:text-start">
          <h2 class="text-lg font-bold text-fg">
            {{ guide.title || t("cities.guide.title", { city: guide.name }) }}
          </h2>
          <p class="text-meta text-fg-muted">
            <template v-if="price != null">
              {{ t("cities.guide.success.order", { order: order.order_number, price: number(price) }) }}
            </template>
            <template v-else>#{{ order.order_number }}</template>
          </p>
          <p class="text-meta text-fg-muted">
            {{ t("cities.guide.success.downloads", { count: downloads }) }}
          </p>
        </div>

        <div class="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto">
          <button
            type="button"
            :disabled="downloading"
            class="inline-flex items-center justify-center gap-2 rounded-control bg-primary-fill px-[22px] py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-70"
            @click="emit('download')"
          >
            <AppIcon :path="mdiTrayArrowDown" :size="20" class="shrink-0" />
            {{ t("cities.guide.success.download_pdf") }}
          </button>
          <a
            v-if="appUrl"
            :href="appUrl"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center justify-center rounded-control border border-border bg-surface px-[22px] py-3.5 text-base font-bold text-fg transition hover:border-primary hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {{ t("cities.guide.success.open_app") }}
          </a>
        </div>
      </div>

      <p v-if="downloadError" role="alert" class="-mt-2 text-sm text-danger-deep">
        {{ downloadError }}
      </p>

      <!-- Tour discount banner: only when the API grants a discount. -->
      <div
        v-if="discount?.percent"
        class="flex w-full flex-col items-start gap-2.5 rounded-card bg-primary-darkest p-5 text-start"
      >
        <h2 class="text-lg font-bold text-white">
          {{ t("cities.guide.success.discount_title", { percent: discount.percent, city: guide.name }) }}
        </h2>
        <p v-if="discount.code" class="text-sm text-primary-light">
          {{ t("cities.guide.success.discount_code", { code: discount.code }) }}
        </p>
        <NuxtLink
          :to="localePath(`/cities/${guide.regionId}`) + '#city-tours'"
          class="inline-flex items-center rounded-control bg-primary-fill px-[22px] py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-darkest"
        >
          {{ t("cities.guide.success.discount_cta", { city: guide.name }) }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Post-purchase city guide screen (Figma 285:13826). Everything shown comes
// from the paid order or the guide product; missing values hide.
import { mdiCheck, mdiTrayArrowDown } from "@mdi/js";
import {
  CITY_GUIDE_DOWNLOAD_LIMIT,
  type ApiCityGuideOrder,
  type CityGuide,
} from "~/composables/useCityGuide";

const props = defineProps<{
  guide: CityGuide;
  order: ApiCityGuideOrder;
  downloading?: boolean;
  downloadError?: string | null;
}>();
const emit = defineEmits<{ download: [] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { number } = useMoney();

const price = computed(() => {
  const o = props.order;
  const value = o.total ?? o.amount ?? o.price ?? props.guide.price;
  return value != null ? Number(value) : null;
});

const downloads = computed(
  () => props.order.downloads_left ?? props.order.download_limit ?? CITY_GUIDE_DOWNLOAD_LIMIT
);

const discount = computed(() => props.order.discount ?? props.guide.discount);

// "Open in the app": the store link for this device, from tours/home → footer.
// Android is detected after mount so SSR and hydration render the same link.
const { data: home } = useToursHome();
const isAndroid = ref(false);
onMounted(() => {
  isAndroid.value = /android/i.test(navigator.userAgent);
});
const appUrl = computed(() => {
  const contact = home.value?.footer?.contact;
  if (!contact) return null;
  return (isAndroid.value ? contact.google_play_url : contact.app_store_url)
    || contact.app_store_url
    || contact.google_play_url
    || null;
});
</script>
