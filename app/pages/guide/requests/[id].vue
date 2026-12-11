<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader
      :title="item?.title || t('guide.requests.detail_title')"
      :breadcrumb="[{ label: t('guide.requests.title'), to: localePath('/guide/requests') }, { label: item?.reference || t('guide.requests.detail_title') }]"
    />

    <!-- Loading (first load only) -->
    <div v-if="pending && !item" class="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="h-80 animate-pulse rounded-card bg-surface-muted" />
      <div class="h-96 animate-pulse rounded-card bg-surface-muted lg:col-span-2" />
    </div>

    <div
      v-else-if="error && !item"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.requests.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <!-- 404: not in the guide's cities and never offered on. -->
    <div
      v-else-if="!item"
      class="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-surface px-6 py-14 text-center"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.offer.not_found") }}</p>
      <CompanyButton :to="localePath('/guide/requests')" variant="outline">{{ t("guide.requests.back") }}</CompanyButton>
    </div>

    <!-- Request leads on the start (right); the offer fills the end. -->
    <div v-else class="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <GuideRequestSummary :request="item" class="lg:sticky lg:top-8" />

      <div class="flex flex-col gap-4 lg:col-span-2">
        <GuideOfferForm v-if="item.canOffer && !item.myOffer" :request="item" @sent="onSent" />

        <template v-else>
          <OfferDetailsCard v-if="item.myOffer" :offer="item.myOffer" :note="t(`guide.requests.notice.${item.status}`)">
            <CompanyButton v-if="item.status === 'accepted'" :to="localePath('/guide/custom-bookings')" variant="primary">
              {{ t("cycle.view_bookings") }}
            </CompanyButton>
            <CompanyButton :to="localePath('/guide/requests')" variant="outline">{{ t("guide.requests.back") }}</CompanyButton>
          </OfferDetailsCard>
          <CompanyNotice v-else :tone="item.status === 'expired' || item.status === 'declined' ? 'neutral' : 'success'">
            {{ t(`guide.requests.notice.${item.status}`) }}
          </CompanyNotice>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { OfferView } from "~/composables/useOfferCycle";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const route = useRoute();
const { t } = useI18n();
const localePath = useLocalePath();
const { fetchOne } = useGuideRequestActions();

const id = computed(() => String(route.params.id));

// 200 for any request the guide can see, with `my_offer` once they offered.
const { data: item, pending, error, refresh } = useAsyncData(
  () => `guide-request-${id.value}`,
  () => fetchOne(id.value)
);

/** Show the sent offer in place of the form at once, then reload the request. */
function onSent(offer: OfferView | null) {
  if (item.value && offer) item.value = { ...item.value, status: "offered", canOffer: false, myOffer: offer };
  refresh();
}

useSeoMeta({ title: () => item.value?.title || t("guide.requests.detail_title") });
</script>
