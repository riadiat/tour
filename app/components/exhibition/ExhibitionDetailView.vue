<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <AppBreadcrumb
        :items="[
          { label: t('exhibitions.breadcrumb_home'), to: '/' },
          parent ?? { label: t('exhibitions.title'), to: '/exhibitions' },
          { label: exhibition.title },
        ]"
      />

      <!-- Body on the start side; sidebar on the end side, sticky on lg. The
           sidebar comes first on small screens so the cover + CTA lead. -->
      <div class="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div class="order-2 flex min-w-0 flex-1 flex-col gap-8 lg:order-1">
          <!-- Header -->
          <header class="flex flex-col gap-3 text-start">
            <span
              v-if="exhibition.category"
              class="inline-flex self-start rounded-surface bg-primary/15 px-3 py-1.5 text-xs font-bold text-primary-deep"
            >
              {{ exhibition.category }}
            </span>
            <h1 class="text-2xl font-bold leading-snug text-fg md:text-3xl lg:text-4xl">
              {{ exhibition.title }}
            </h1>
            <p v-if="exhibition.tagline" class="text-fg-muted md:text-lg">{{ exhibition.tagline }}</p>

            <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span v-if="date" class="inline-flex items-center gap-1.5">
                <AppIcon :path="mdiCalendarBlankOutline" :size="16" class="text-fg-subtle" />
                <span class="text-fg-muted">{{ t("exhibitions.detail.date") }}</span>
                <span class="font-bold text-primary-deep">{{ date }}</span>
              </span>
              <span v-if="exhibition.city" class="inline-flex items-center gap-1.5">
                <AppIcon :path="mdiMapMarkerOutline" :size="16" class="text-fg-subtle" />
                <span class="text-fg-muted">{{ t("exhibitions.detail.city") }}</span>
                <span class="font-bold text-primary-deep">{{ exhibition.city }}</span>
              </span>
              <ClientOnly>
                <span
                  v-if="daysLeft > 0"
                  class="rounded-full bg-warning/20 px-2.5 py-1 text-xs font-bold text-fg"
                >
                  {{ t("exhibitions.detail.starts_in_days", { days: daysLeft }, daysLeft) }}
                </span>
              </ClientOnly>
            </div>
          </header>

          <!-- About -->
          <section v-if="exhibition.description" class="detail-section" aria-labelledby="ex-about">
            <h2 id="ex-about" class="detail-title">{{ t("exhibitions.detail.about") }}</h2>
            <p class="whitespace-pre-line text-base leading-loose text-fg md:text-lg">{{ exhibition.description }}</p>
          </section>

          <!-- Goals -->
          <section v-if="exhibition.goals" class="detail-section" aria-labelledby="ex-goals">
            <h2 id="ex-goals" class="detail-title">{{ t("exhibitions.detail.goals") }}</h2>
            <p class="flex items-start gap-3 text-base leading-loose text-fg md:text-lg">
              <span class="mt-1 flex size-8 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary-deep">
                <AppIcon :path="mdiBullseyeArrow" :size="18" />
              </span>
              <span class="whitespace-pre-line">{{ exhibition.goals }}</span>
            </p>
          </section>

          <!-- Important info -->
          <section class="detail-section" aria-labelledby="ex-info">
            <h2 id="ex-info" class="detail-title">{{ t("exhibitions.detail.info") }}</h2>
            <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                v-for="fact in facts"
                :key="fact.key"
                class="flex items-center gap-3.5 rounded-tile border border-border bg-surface px-5 py-4"
                :class="{ 'sm:col-span-2': fact.wide }"
              >
                <span class="flex size-11 shrink-0 items-center justify-center rounded-tile bg-primary/10 text-primary-deep">
                  <AppIcon :path="fact.icon" :size="20" />
                </span>
                <div class="flex min-w-0 flex-col gap-0.5">
                  <dt class="text-xs text-fg-muted">{{ fact.label }}</dt>
                  <dd class="inline-flex flex-wrap items-center gap-x-1 font-bold text-fg">
                    {{ fact.value }}
                    <AppRiyal v-if="fact.riyal" :size="18" />
                    <a
                      v-if="fact.key === 'venue' && exhibition.mapUrl"
                      :href="exhibition.mapUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="ms-1 inline-flex items-center gap-1 text-sm text-primary-deep underline-offset-4 hover:underline"
                    >
                      {{ t("exhibitions.detail.view_map") }}
                      <AppIcon :path="mdiOpenInNew" :size="14" />
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <!-- Share -->
          <section class="detail-section" aria-labelledby="ex-share">
            <h2 id="ex-share" class="detail-title">{{ t("exhibitions.detail.share") }}</h2>
            <AppShareButtons :title="exhibition.title" :label="t('exhibitions.detail.share')" />
          </section>
        </div>

        <!-- Sidebar -->
        <aside class="order-1 flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:order-2 lg:w-[380px] lg:shrink-0">
          <div class="aspect-[16/10] overflow-hidden rounded-card bg-surface-muted">
            <NuxtImg
              v-if="exhibition.image"
              :src="exhibition.image"
              :alt="exhibition.title"
              width="380"
              height="238"
              format="webp"
              fetchpriority="high"
              preload
              sizes="100vw lg:380px"
              class="h-full w-full object-cover"
            />
          </div>

          <div class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
            <div class="flex items-center justify-between gap-3">
              <span class="text-fg-muted">{{ t("exhibitions.detail.ticket") }}</span>
              <span class="inline-flex items-center gap-1 text-2xl font-bold text-fg">
                <template v-if="exhibition.price > 0">
                  {{ exhibition.price }} <AppRiyal :size="24" />
                </template>
                <span v-else class="text-success-deep">{{ t("exhibitions.free") }}</span>
              </span>
            </div>

            <!-- Ended: shown on the client, where "now" is the visitor's. -->
            <ClientOnly>
              <p
                v-if="ended"
                class="flex items-center justify-center gap-2 rounded-control border border-border bg-bg p-4 font-bold text-fg-muted"
              >
                <AppIcon :path="mdiCalendarRemoveOutline" :size="22" />
                {{ t("exhibitions.detail.ended") }}
              </p>
              <template v-else>
                <div v-if="upcoming" class="rounded-control bg-primary-darkest p-4 text-white">
                  <ExhibitionCountdown :target="exhibition.startsAt!" />
                </div>
              </template>
            </ClientOnly>

            <template v-if="!ended">
              <a
                v-if="bookUrl"
                :href="bookUrl"
                target="_blank"
                rel="noopener"
                class="cta"
              >
                <AppIcon :path="mdiTicketOutline" :size="22" />
                {{ t("exhibitions.detail.book_riadiat") }}
                <AppIcon :path="mdiOpenInNew" :size="18" />
              </a>
              <NuxtLink v-else :to="localePath('/contact')" class="cta">
                <AppIcon :path="mdiTicketOutline" :size="22" />
                {{ t("exhibitions.detail.book") }}
              </NuxtLink>
              <p class="text-center text-xs text-fg-muted">
                {{ bookUrl ? t("exhibitions.detail.book_riadiat_hint") : t("exhibitions.detail.book_hint") }}
              </p>
            </template>
          </div>

          <!-- Organizer -->
          <div
            v-if="exhibition.organizer"
            class="flex items-center gap-3 rounded-card border border-border bg-surface p-4"
          >
            <span class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary-deep">
              <NuxtImg
                v-if="exhibition.organizer.image"
                :src="exhibition.organizer.image"
                alt=""
                width="56"
                height="56"
                format="webp"
                loading="lazy"
                class="h-full w-full object-cover"
              />
              <AppIcon v-else :path="mdiAccountOutline" :size="26" />
            </span>
            <div class="flex min-w-0 flex-col text-start">
              <span class="text-xs text-fg-muted">{{ t("exhibitions.detail.organizer") }}</span>
              <span class="truncate font-bold text-fg">{{ exhibition.organizer.name }}</span>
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
  mdiBullseyeArrow,
  mdiCalendarBlankOutline,
  mdiCalendarRemoveOutline,
  mdiMapMarkerOutline,
  mdiOpenInNew,
  mdiSignDirection,
  mdiTicketOutline,
  mdiTimerOutline,
  mdiWalletOutline,
} from "@mdi/js";
import type { ExhibitionDetail } from "~/composables/useExhibitions";

const props = defineProps<{
  exhibition: ExhibitionDetail;
  /** Middle breadcrumb (defaults to the exhibitions listing). */
  parent?: { label: string; to: string };
  /** External booking link; without it the CTA points to /contact. */
  bookUrl?: string;
}>();

const { t, locale } = useI18n();
const localePath = useLocalePath();

const start = computed(() => (props.exhibition.startsAt ? new Date(props.exhibition.startsAt) : null));
const end = computed(() => (props.exhibition.endsAt ? new Date(props.exhibition.endsAt) : null));
// Single date, or "31 مايو – 2 يونيو 2027" for multi-day events.
const date = computed(() => {
  if (!start.value) return "";
  const full = { day: "numeric", month: "long", year: "numeric", timeZone: EVENT_TIME_ZONE } as const;
  if (!end.value) return formatDisplayDate(start.value, locale.value, full);
  const year = (d: Date) => new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: EVENT_TIME_ZONE }).format(d);
  const from = formatDisplayDate(
    start.value,
    locale.value,
    year(start.value) === year(end.value) ? { day: "numeric", month: "long", timeZone: EVENT_TIME_ZONE } : full
  );
  return `${from} – ${formatDisplayDate(end.value, locale.value, full)}`;
});
const time = computed(() =>
  start.value && !props.exhibition.allDay
    ? new Intl.DateTimeFormat(dateLocaleTag(locale.value), { hour: "numeric", minute: "2-digit", timeZone: EVENT_TIME_ZONE }).format(start.value)
    : ""
);

// "Now" only exists on the client; on the server nothing reads as ended.
const now = ref<number | null>(null);
onMounted(() => (now.value = Date.now()));
// An event has ended once its last day (or its start, if single-day) is over.
const ended = computed(() => {
  const last = end.value ?? start.value;
  if (!last || now.value === null) return false;
  const endOfDay = props.exhibition.allDay ? last.getTime() + 86_400_000 : last.getTime();
  return endOfDay < now.value;
});
const upcoming = computed(() => !!start.value && now.value !== null && start.value.getTime() > now.value);
const daysLeft = computed(() =>
  start.value && now.value !== null ? Math.ceil((start.value.getTime() - now.value) / 86_400_000) : 0
);

const facts = computed(() => {
  const e = props.exhibition;
  const list: { key: string; icon: string; label: string; value: string | number; wide?: boolean; riyal?: boolean }[] = [];
  if (date.value) list.push({ key: "date", icon: mdiCalendarBlankOutline, label: t("exhibitions.detail.date"), value: date.value });
  if (time.value) list.push({ key: "time", icon: mdiTimerOutline, label: t("exhibitions.detail.time"), value: time.value });
  if (e.category) list.push({ key: "category", icon: mdiSignDirection, label: t("exhibitions.detail.category"), value: e.category });
  list.push({
    key: "price",
    icon: mdiWalletOutline,
    label: t("exhibitions.detail.ticket"),
    value: e.price > 0 ? e.price : t("exhibitions.free"),
    riyal: e.price > 0,
  });
  if (e.participants > 0)
    list.push({ key: "participants", icon: mdiAccountGroupOutline, label: t("exhibitions.detail.participants"), value: e.participants });
  if (e.venue || e.city)
    list.push({
      key: "venue",
      icon: mdiMapMarkerOutline,
      label: t("exhibitions.detail.venue"),
      value: [e.venue, e.city].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(" · "),
      wide: true,
    });
  // Keep the grid tidy: an odd card out spans both columns.
  const narrow = list.filter((f) => !f.wide);
  if (narrow.length % 2 === 1) narrow[narrow.length - 1]!.wide = true;
  return list;
});
</script>

<style scoped>
.detail-section {
  @apply flex flex-col gap-4 border-t border-border pt-8 text-start;
}
.cta {
  @apply flex h-14 items-center justify-center gap-2 rounded-control bg-primary-fill px-4 text-lg font-bold text-white transition hover:bg-primary-fill-hover active:scale-[0.98];
}
.detail-title {
  @apply text-xl font-bold text-fg md:text-2xl;
}
</style>
