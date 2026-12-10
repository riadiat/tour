<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.reviews.title')" :subtitle="t('guide.reviews.subtitle')" />

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="flex flex-col gap-5" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="grid grid-cols-2 gap-3 md:gap-4">
        <div v-for="n in 2" :key="n" class="h-[104px] animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div v-for="n in 3" :key="n" class="h-32 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <!-- The endpoint isn't deployed yet (404): say so instead of an error. -->
    <p
      v-else-if="unavailable"
      class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted"
    >
      {{ t("guide.reviews.unavailable") }}
    </p>

    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.reviews.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <template v-else>
      <CompanyStatGrid :stats="kpis" />

      <ul v-if="reviews.length" class="flex flex-col gap-4" :aria-busy="pending || undefined">
        <li v-for="r in reviews" :key="r.id" class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
          <!-- Reviewer on the start edge, stars on the end. -->
          <header class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 items-center gap-3">
              <CompanyAvatar :name="r.name" :src="r.avatar" />
              <div class="min-w-0">
                <p class="text-ui font-bold text-fg">{{ r.name || t("company.reviews.anonymous") }}</p>
                <p v-if="r.date" class="text-xs text-fg-muted">{{ r.date }}</p>
              </div>
            </div>
            <CompanyStars v-if="r.rating" :value="r.rating" />
          </header>
          <p v-if="r.comment" class="text-sm leading-relaxed text-fg">{{ r.comment }}</p>
        </li>
      </ul>
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ t("guide.reviews.empty") }}
      </p>

      <nav v-if="lastPage > 1" class="flex items-center justify-between gap-3" :aria-label="t('guide.reviews.pages')">
        <CompanyButton variant="outline" :disabled="page <= 1 || pending" @click="page--">{{ t("guide.requests.prev") }}</CompanyButton>
        <span class="text-sm text-fg-muted">{{ t("guide.reviews.page_of", { page, last: lastPage }) }}</span>
        <CompanyButton variant="outline" :disabled="page >= lastPage || pending" @click="page++">{{ t("guide.requests.next") }}</CompanyButton>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { CompanyStat } from "~/types/company";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { number } = useMoney();
const { page, lastPage, total, average, reviews, unavailable, loaded, pending, error, refresh } = useGuideReviews();

const kpis = computed<CompanyStat[]>(() => [
  {
    key: "avg",
    value: average.value == null ? "—" : `★ ${average.value.toFixed(1)}`,
    caption: t("guide.reviews.average"),
    tone: "accent",
  },
  { key: "count", value: number(total.value), caption: t("guide.reviews.count"), tone: "info" },
]);

watch(page, () => {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
});

useSeoMeta({ title: () => t("guide.reviews.title") });
</script>
