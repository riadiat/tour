<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('company.reviews.title')" :subtitle="t('company.reviews.subtitle')" />

    <CompanyComingSoon v-if="unavailable" section />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <!-- Reviews lead on the start edge; the rating breakdown trails. -->
      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="flex min-w-0 flex-col gap-4">
          <CompanyChipTabs v-model="filter" :options="tabs" shape="rounded" />

          <CompanyLoadState
            :pending="pending && !reviews.length"
            :error="error"
            :rows="3"
            row-class="h-[150px]"
            :empty="!visible.length"
            :empty-text="reviews.length ? t('company.reviews.none_here') : t('company.reviews.empty')"
            @retry="refresh()"
          >
            <div class="flex flex-col gap-4">
              <CompanyReviewCard
                v-for="review in visible"
                :key="review.id"
                :review="review"
                :company-name="companyName"
                :sending="replying === review.id"
                :submit="reply"
              />
              <CompanyPagerBar v-if="pager.hasPrev || pager.hasNext" :pager="pager" />
            </div>
          </CompanyLoadState>
        </div>

        <CompanyReviewSummary v-if="reviews.length" :distribution="distribution" :praised="praised" :criticized="criticized" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { ReviewFilter } from "~/composables/useCompanyReviews";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t, locale } = useI18n();
const { reviews, visible, pager, stats, filter, awaiting, distribution, praised, criticized, reply, replying, pending, error, unavailable, refresh } =
  useCompanyReviews();

// Shown on posted replies ("ردّ واحة نجد"); the layout already loads it.
const summary = useCompanySummary();
const companyName = computed(() => {
  const c = rawObj(rawData(summary.data.value).company) ?? {};
  return rawText(c.name ?? c.trade_name, locale.value);
});

const FILTERS: ReviewFilter[] = ["awaiting", "all", "five", "four_less"];
const tabs = computed<ChipTab<ReviewFilter>[]>(() =>
  FILTERS.map((f) => ({ value: f, label: t(`company.reviews.filters.${f}`), badge: f === "awaiting" && awaiting.value ? awaiting.value : undefined }))
);

useSeoMeta({ title: () => t("company.reviews.title") });
</script>
