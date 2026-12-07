<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <AppBreadcrumb
        :items="[
          { label: t('workspaces.breadcrumb_home'), to: '/' },
          { label: t('workspaces.title'), to: '/workspaces' },
          { label: place.title },
        ]"
      />

      <!-- Head: title + location on the start side, share on the end side -->
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="flex min-w-0 flex-col gap-2 text-start">
          <div class="flex flex-wrap items-center gap-2">
            <span
              v-for="pill in [place.category, place.type].filter((v, i, a) => v && a.indexOf(v) === i)"
              :key="pill"
              class="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary-deep"
            >
              {{ pill }}
            </span>
          </div>
          <h1 class="text-2xl font-bold leading-tight text-fg md:text-3xl lg:text-[40px]">{{ place.title }}</h1>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-muted">
            <span v-if="place.location" class="inline-flex items-center gap-1.5">
              <AppIcon :path="mdiMapMarkerOutline" :size="20" />
              {{ place.location }}
            </span>
            <span v-if="place.rating.count" class="inline-flex items-center gap-1.5">
              <AppIcon :path="mdiStar" :size="18" class="text-warning" />
              <span class="font-bold text-fg">{{ place.rating.average.toFixed(1) }}</span>
              ({{ t("workspaces.detail.reviews_count", { count: place.rating.count }, place.rating.count) }})
            </span>
          </div>
        </div>
        <AppShareButtons class="shrink-0" :title="place.title" :label="t('place.share')" />
      </header>

      <WorkspaceGallery v-if="place.images.length" :images="place.images" :alt="place.title" />

      <!-- Body (start) + booking sidebar (end, sticky on lg). On smaller
           screens the booking card comes right after the gallery. -->
      <div class="mt-2 flex flex-col gap-8 lg:flex-row lg:items-start">
        <div class="order-2 flex min-w-0 flex-1 flex-col lg:order-1">
          <!-- About -->
          <section class="ws-section !border-0 !pt-0" aria-labelledby="ws-about">
            <h2 id="ws-about" class="ws-title">{{ t("workspaces.detail.about") }}</h2>

            <ul v-if="openDays.length" class="flex flex-col gap-2 text-[15px] text-fg-muted">
              <li class="flex items-start gap-2">
                <AppIcon :path="mdiCalendarBlankOutline" :size="20" class="mt-0.5 shrink-0 text-primary-deep" />
                <span>{{ openDays }}</span>
              </li>
              <li v-if="hours" class="flex items-start gap-2">
                <AppIcon :path="mdiClockOutline" :size="20" class="mt-0.5 shrink-0 text-primary-deep" />
                <span>{{ hours }}</span>
              </li>
            </ul>

            <p v-if="place.description" class="whitespace-pre-line leading-[1.85] text-fg-muted">{{ place.description }}</p>

            <!-- Property chips -->
            <ul v-if="chips.length" class="flex flex-wrap gap-3">
              <li
                v-for="chip in chips"
                :key="chip.key"
                class="inline-flex h-14 items-center gap-2.5 rounded-xl border border-border bg-surface px-4 text-[15px] font-bold text-fg"
              >
                <AppIcon :path="chip.icon" :size="22" class="text-primary-deep" />
                {{ chip.label }}
              </li>
            </ul>

            <!-- Host -->
            <div v-if="place.host" class="flex items-center gap-3 rounded-xl bg-surface p-4">
              <span class="flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/15 text-primary-deep">
                <NuxtImg
                  v-if="place.host.image"
                  :src="place.host.image"
                  alt=""
                  width="52"
                  height="52"
                  format="webp"
                  loading="lazy"
                  class="h-full w-full object-cover"
                />
                <AppIcon v-else :path="mdiAccountOutline" :size="26" />
              </span>
              <div class="flex flex-col text-start">
                <span class="font-bold text-fg">{{ t("workspaces.detail.host", { name: place.host.name }) }}</span>
                <span class="text-sm text-fg-muted">{{ place.host.title || t("workspaces.detail.host_role") }}</span>
              </div>
            </div>
          </section>

          <!-- Features -->
          <section v-if="place.features.length" class="ws-section" aria-labelledby="ws-features">
            <h2 id="ws-features" class="ws-title">{{ t("workspaces.detail.features") }}</h2>
            <ul class="grid grid-cols-1 gap-x-6 gap-y-4 min-[480px]:grid-cols-2 md:grid-cols-3">
              <li v-for="f in visibleFeatures" :key="f.id" class="flex items-center gap-3 text-[15px] text-fg">
                <span class="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary-deep">
                  <AppIcon :path="mdiCheckCircleOutline" :size="20" />
                </span>
                {{ f.title }}
              </li>
            </ul>
            <button
              v-if="place.features.length > FEATURES_SHOWN"
              type="button"
              class="h-11 self-start rounded-control border border-primary-deep px-5 font-bold text-primary-deep transition hover:bg-primary/10"
              @click="allFeatures = !allFeatures"
            >
              {{ allFeatures ? t("workspaces.show_less") : t("workspaces.show_more") }}
            </button>
          </section>

          <!-- Location -->
          <section v-if="place.coords" class="ws-section" aria-labelledby="ws-location">
            <h2 id="ws-location" class="ws-title">{{ t("workspaces.detail.location") }}</h2>
            <div class="relative h-[280px] overflow-hidden rounded-card bg-surface-muted">
              <iframe
                :src="mapUrl"
                :title="t('workspaces.detail.location')"
                class="h-full w-full border-0"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              />
              <span class="absolute end-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                {{ t("workspaces.detail.our_location") }}
              </span>
            </div>
          </section>

          <!-- Rules -->
          <section v-if="place.rules.length" class="ws-section" aria-labelledby="ws-rules">
            <h2 id="ws-rules" class="ws-title">{{ t("workspaces.detail.rules") }}</h2>
            <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <li v-for="rule in place.rules" :key="rule" class="flex items-center gap-3 text-[15px] text-fg">
                <span class="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary-deep">
                  <AppIcon :path="mdiCheck" :size="18" />
                </span>
                {{ rule }}
              </li>
            </ul>
          </section>

          <!-- Cancellation policies -->
          <section v-if="place.policies.length" class="ws-section" aria-labelledby="ws-policies">
            <h2 id="ws-policies" class="ws-title">{{ t("workspaces.detail.policies") }}</h2>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div v-for="p in place.policies" :key="p.key" class="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                <span class="text-sm text-fg-muted">{{ t(`workspaces.detail.policy_${p.key}`) }}</span>
                <span class="font-bold text-fg">{{ p.name }}</span>
                <p class="text-sm leading-relaxed text-fg-muted">{{ p.description }}</p>
              </div>
            </div>
          </section>

          <!-- Reviews (only when there are any) -->
          <section v-if="place.reviews.length" class="ws-section" aria-labelledby="ws-reviews">
            <h2 id="ws-reviews" class="ws-title">{{ t("workspaces.detail.reviews") }}</h2>
            <ul class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <li v-for="r in place.reviews.slice(0, reviewsShown)" :key="r.id" class="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-fg">{{ r.name }}</span>
                  <span class="inline-flex items-center gap-1 text-sm font-bold text-fg">
                    <AppIcon :path="mdiStar" :size="16" class="text-warning" />{{ r.rating }}
                  </span>
                </div>
                <p v-if="r.comment" class="text-sm leading-relaxed text-fg-muted">{{ r.comment }}</p>
              </li>
            </ul>
            <button
              v-if="place.reviews.length > reviewsShown"
              type="button"
              class="h-11 self-start rounded-control border border-primary-deep px-5 font-bold text-primary-deep transition hover:bg-primary/10"
              @click="reviewsShown += 6"
            >
              {{ t("workspaces.show_more") }}
            </button>
          </section>
        </div>

        <!-- Sidebar -->
        <aside class="order-1 flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:order-2 lg:w-[380px] lg:shrink-0">
          <div class="flex flex-col gap-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 class="text-xl font-bold text-fg">{{ t("workspaces.detail.prices") }}</h2>
            <ul class="flex flex-col gap-3">
              <li
                v-for="row in priceRows"
                :key="row.unit"
                class="flex items-center justify-between gap-3 rounded-xl bg-bg px-4 py-3"
              >
                <span class="text-fg-muted">{{ t(`workspaces.detail.price_${row.unit}`) }}</span>
                <span class="inline-flex items-center gap-1 text-xl font-bold text-primary-deep">
                  {{ number(row.value) }} <AppRiyal :size="20" />
                </span>
              </li>
            </ul>

            <p
              v-if="place.bookingStatus === 'closed'"
              class="flex items-center justify-center gap-2 rounded-control border border-border bg-bg p-4 font-bold text-fg-muted"
            >
              <AppIcon :path="mdiCalendarRemoveOutline" :size="22" />
              {{ t("workspaces.closed") }}
            </p>
            <template v-else>
              <a
                :href="bookingUrl"
                target="_blank"
                rel="noopener"
                class="flex h-[52px] items-center justify-center gap-2 rounded-control bg-primary px-4 text-[17px] font-bold text-white transition hover:bg-primary-deep active:scale-[0.98]"
              >
                {{ t("workspaces.detail.book") }}
                <AppIcon :path="mdiOpenInNew" :size="18" />
              </a>
              <p class="text-center text-xs text-fg-muted">{{ t("workspaces.detail.book_hint") }}</p>
            </template>
          </div>

          <!-- Discounts -->
          <div v-if="place.discounts.length" class="flex flex-col gap-3 rounded-card border border-border bg-surface p-6">
            <h2 class="text-xl font-bold text-fg">{{ t("workspaces.detail.discounts") }}</h2>
            <div v-for="d in place.discounts" :key="d.id" class="rounded-xl bg-primary/10 px-4 py-3.5 text-start">
              <p class="font-bold text-primary-deep">{{ d.title }}</p>
              <p v-if="d.description && d.description !== d.title" class="mt-1 text-sm text-fg-muted">{{ d.description }}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  mdiAccountGroupOutline,
  mdiAccountOutline,
  mdiCalendarBlankOutline,
  mdiCalendarRemoveOutline,
  mdiCheck,
  mdiCheckCircleOutline,
  mdiClockOutline,
  mdiMapMarkerOutline,
  mdiOpenInNew,
  mdiRulerSquare,
  mdiStar,
} from "@mdi/js";
import type { WorkspaceDetail } from "~/composables/useWorkspaces";

const props = defineProps<{ place: WorkspaceDetail }>();

const { t, locale } = useI18n();
const { number } = useMoney();
const config = useRuntimeConfig();

const FEATURES_SHOWN = 9;
const allFeatures = ref(false);
const visibleFeatures = computed(() =>
  allFeatures.value ? props.place.features : props.place.features.slice(0, FEATURES_SHOWN)
);
const reviewsShown = ref(6);

// Weekday 0 = Sunday. 2023-01-01 was a Sunday, so day `n` is Jan 1 + n.
const weekdayName = (n: number) =>
  new Intl.DateTimeFormat(dateLocaleTag(locale.value), { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2023, 0, 1 + n))
  );
const time12 = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(dateLocaleTag(locale.value), { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(2023, 0, 1, h, m))
  );
};

const openDays = computed(() =>
  props.place.openDays.map((d) => weekdayName(d.weekday)).join(locale.value === "en" ? ", " : "، ")
);

// One line when every open day shares the same hours (the common case).
const hours = computed(() => {
  const withHours = props.place.openDays.filter((d) => d.start && d.end);
  if (!withHours.length) return "";
  const first = withHours[0]!;
  const same = withHours.every((d) => d.start === first.start && d.end === first.end);
  if (same) return t("workspaces.detail.hours", { start: time12(first.start!), end: time12(first.end!) });
  return withHours.map((d) => `${weekdayName(d.weekday)}: ${time12(d.start!)} – ${time12(d.end!)}`).join(" · ");
});

const chips = computed(() => {
  const list: { key: string; icon: string; label: string }[] = [];
  if (props.place.area) list.push({ key: "area", icon: mdiRulerSquare, label: t("workspaces.detail.area", { value: number(props.place.area) }) });
  if (props.place.seats) list.push({ key: "seats", icon: mdiAccountGroupOutline, label: t("workspaces.detail.seats", { value: props.place.seats }, props.place.seats) });
  return list;
});

const priceRows = computed(() =>
  [
    { unit: "day" as const, value: props.place.priceDay },
    { unit: "hour" as const, value: props.place.priceHour },
  ].filter((r) => r.value > 0)
);

const mapUrl = computed(() =>
  props.place.coords
    ? `https://maps.google.com/maps?q=${props.place.coords.lat},${props.place.coords.lng}&z=15&output=embed&hl=${locale.value}`
    : ""
);

// Booking (login, request, payment) runs on the main Riadiat platform.
const bookingUrl = computed(() => {
  const base = String(config.public.riadiatUrl || "https://riadiat.sa").replace(/\/+$/, "");
  return `${base}${locale.value === "en" ? "/en" : ""}/workspaces/${props.place.id}`;
});
</script>

<style scoped>
.ws-section {
  @apply flex flex-col gap-5 border-t border-border py-8 text-start;
}
.ws-title {
  @apply text-xl font-bold text-fg md:text-2xl;
}
</style>
