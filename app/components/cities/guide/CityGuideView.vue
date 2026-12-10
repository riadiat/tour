<template>
  <div class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-6 md:px-8 md:py-8">
      <!-- Two-column grid: the sales content leads on the start edge (right in
           RTL), the purchase card trails on the end edge and sticks while the
           content scrolls. On mobile the grid collapses to one column in source
           order — header, purchase card, then the rest — so the price/CTA sit
           high without burying the heading. -->
      <div
        class="grid gap-x-10 gap-y-8 lg:grid-cols-[1fr_380px] lg:items-start"
      >
        <!-- Header (start column, top) -->
        <header class="flex flex-col gap-2 text-start lg:col-start-1 lg:row-start-1">
          <nav
            class="flex flex-wrap items-center gap-1.5 text-sm text-fg-muted"
            :aria-label="t('cities.guide.breadcrumb')"
          >
            <NuxtLink :to="localePath('/')" class="transition hover:text-primary-deep">
              {{ t("nav.home") }}
            </NuxtLink>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <span>{{ t("cities.breadcrumb_cities") }}</span>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <NuxtLink
              :to="localePath(`/cities/${guide.regionId}`)"
              class="transition hover:text-primary-deep"
            >
              {{ guide.name }}
            </NuxtLink>
            <AppIcon :path="mdiChevronLeft" :size="15" class="shrink-0 ltr:rotate-180" />
            <span class="text-fg">{{ t("cities.guide.breadcrumb") }}</span>
          </nav>

          <h1 class="mt-1 text-3xl font-bold leading-tight text-fg md:text-5xl">
            {{ guide.title || t("cities.guide.title", { city: guide.name }) }}
          </h1>

          <p class="max-w-2xl text-base leading-relaxed text-fg-muted md:text-lg">
            {{ t("cities.guide.subtitle") }}
          </p>

          <!-- Rating/buyers only when the API has them (rating is null for now). -->
          <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span v-if="guide.rating != null" class="font-semibold text-warning-deep">
              {{ t("cities.guide.rating", { rating: Number(guide.rating).toFixed(1), count: guide.buyers_count ?? 0 }) }}
            </span>
            <span v-else-if="guide.buyers_count" class="font-semibold text-fg">
              {{ t("cities.guide.buyers", { count: guide.buyers_count }, guide.buyers_count) }}
            </span>
            <span class="text-fg-muted">{{ t("cities.guide.rating_note") }}</span>
          </div>
        </header>

        <!-- Purchase card (end column, spans both rows, sticky) -->
        <aside
          class="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-24"
        >
          <div
            class="flex flex-col gap-3.5 rounded-panel border border-border bg-surface p-6"
          >
            <!-- Cover -->
            <div
              class="flex h-[200px] flex-col justify-between rounded-[14px] bg-primary-darkest p-5 text-end"
            >
              <h2 class="text-[26px] font-bold leading-snug text-white">
                {{ guide.title || t("cities.guide.title", { city: guide.name }) }}
              </h2>
              <p v-if="coverMeta" class="text-meta text-primary-deep">{{ coverMeta }}</p>
            </div>

            <!-- Price row -->
            <div class="flex items-center justify-between">
              <span class="text-meta text-fg-muted">{{ t("cities.guide.format") }}</span>
              <span v-if="guide.price != null" class="text-[28px] font-bold text-fg">
                {{ priceLabel }}
              </span>
            </div>

            <!-- Checklist -->
            <ul class="flex flex-col gap-2 ">
              <li
                v-for="(item, i) in checklist"
                :key="i"
                class="flex items-center  gap-2 text-sm text-primary-deep"
              >
                <AppIcon :path="mdiCheck" :size="16" class="shrink-0" />
                <span>{{ item }}</span>
              </li>
            </ul>

            <!-- Payment method → POST …/city-guide/purchase → gateway.
                 Gifting has no endpoint yet (BACKEND_REQUESTS.md #22). -->
            <fieldset v-if="guide.price != null" class="mt-1 flex flex-col gap-2">
              <legend class="mb-2 text-meta font-semibold text-fg">
                {{ t("cities.guide.method") }}
              </legend>
              <div class="grid grid-cols-2 gap-2">
                <label
                  v-for="m in CITY_GUIDE_PAYMENT_METHODS"
                  :key="m"
                  class="flex cursor-pointer items-center justify-center rounded-control border px-3 py-2.5 text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-fill"
                  :class="method === m
                    ? 'border-primary bg-primary/10 text-primary-deep'
                    : 'border-border text-fg hover:border-primary'"
                >
                  <input v-model="method" type="radio" name="guide-payment-method" :value="m" class="sr-only">
                  {{ t(`cities.guide.methods.${m}`) }}
                </label>
              </div>
            </fieldset>

            <button
              v-if="guide.price != null"
              type="button"
              :disabled="buying"
              class="mt-1 inline-flex w-full items-center justify-center rounded-control bg-primary-fill px-6 py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-70"
              @click="onBuy"
            >
              {{ buying ? t("cities.guide.buying") : t("cities.guide.buy") }}
            </button>
            <p v-if="buyError" role="alert" class="text-sm text-danger-deep">{{ buyError }}</p>
          </div>
        </aside>

        <!-- Content (start column, below header) -->
        <div class="flex flex-col gap-7 lg:col-start-1 lg:row-start-2">
          <!-- What's inside -->
          <section
            class="flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
            aria-labelledby="guide-contents-title"
          >
            <h2 id="guide-contents-title" class="text-xl font-bold text-fg md:text-2xl">
              {{ t("cities.guide.contents_title") }}
            </h2>

            <p v-if="!guide.contents.length" class="text-sm text-fg-muted">{{ t("cities.guide.contents_empty") }}</p>
            <ol v-else class="flex flex-col gap-3">
              <li
                v-for="(item, i) in guide.contents"
                :key="i"
                class="flex items-start gap-3.5"
              >
                <span
                  class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-ui font-bold text-primary-deep"
                >
                  {{ i + 1 }}
                </span>
                <div class="min-w-0 text-start">
                  <h3 class="font-bold text-fg">{{ item.title }}</h3>
                  <p v-if="item.desc" class="text-sm leading-relaxed text-fg-muted">{{ item.desc }}</p>
                </div>
              </li>
            </ol>
          </section>

          <!-- Preview pages from the API (`preview_images`); hidden when none. -->
          <section
            v-if="guide.preview_images.length"
            class="flex flex-col gap-3"
            aria-labelledby="guide-preview-title"
          >
            <h2 id="guide-preview-title" class="text-xl font-bold text-fg md:text-2xl">
              {{ t("cities.guide.preview_title") }}
            </h2>

            <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <li
                v-for="(src, i) in guide.preview_images"
                :key="src"
                class="relative h-[220px] overflow-hidden rounded-xl border border-border bg-surface-muted"
              >
                <NuxtImg
                  :src="src"
                  :alt="`${guide.title} — ${i + 1}`"
                  width="320"
                  height="220"
                  format="webp"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiChevronLeft } from "@mdi/js";
import {
  CITY_GUIDE_PAYMENT_METHODS,
  type CityGuide,
  type CityGuidePaymentMethod,
} from "~/composables/useCityGuide";

const props = defineProps<{ guide: CityGuide }>();
const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { number } = useMoney();
const { isAuthenticated } = useAuth();
const { purchase } = useCityGuidePurchase(() => props.guide.regionId);

const method = ref<CityGuidePaymentMethod>("card");
const buying = ref(false);
const buyError = ref<string | null>(null);

async function onBuy() {
  if (buying.value) return;
  // Purchasing needs an account: sign in, then come back here.
  if (!isAuthenticated.value) {
    await navigateTo(localePath({ path: "/login", query: { redirect: route.fullPath } }));
    return;
  }
  buying.value = true;
  buyError.value = null;
  try {
    await purchase(method.value);
    // On success the browser is leaving for the gateway; keep the button busy.
  } catch (e) {
    buyError.value = parseAuthError(e).message ?? t("cities.guide.buy_error");
    buying.value = false;
  }
}

/** "2026 · 86 صفحة", or just the year while `pages` is null. */
const coverMeta = computed(() => {
  const { year, pages } = props.guide;
  if (year && pages) return t("cities.guide.cover_meta", { year, pages });
  return year ? String(year) : "";
});

const priceLabel = computed(() => {
  const currency = !props.guide.currency || props.guide.currency === "SAR" ? t("tours.currency") : props.guide.currency;
  return `${number(Number(props.guide.price))} ${currency}`;
});

// Reusable chrome; the discount line only when the API sends a discount
// (it's null for now — never a made-up percentage).
const checklist = computed(() => [
  t("cities.guide.checklist.instant"),
  t("cities.guide.checklist.updates"),
  t("cities.guide.checklist.offline"),
  ...(props.guide.discount?.percent
    ? [t("cities.guide.checklist.discount", { percent: props.guide.discount.percent, city: props.guide.name })]
    : []),
]);
</script>
