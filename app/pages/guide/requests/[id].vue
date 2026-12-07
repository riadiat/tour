<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader
      :title="item?.title || t('guide.requests.detail_title')"
      :breadcrumb="[{ label: t('guide.requests.title'), to: localePath('/guide/requests') }, { label: t('guide.requests.detail_title') }]"
    />

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="h-80 animate-pulse rounded-card bg-surface-muted" />
      <div class="h-96 animate-pulse rounded-card bg-surface-muted lg:col-span-2" />
    </div>

    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.requests.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <!-- Not in the list: closed, or no longer open to this guide (there's no
         single-request endpoint to tell the two apart — BACKEND_REQUESTS #9). -->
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

      <div class="lg:col-span-2">
        <GuideOfferForm v-if="showForm" :request="item" />
        <CompanyNotice v-else :tone="item.status === 'closed' ? 'neutral' : 'success'">
          {{ t(`guide.requests.notice.${item.status}`) }}
        </CompanyNotice>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const route = useRoute();
const { t } = useI18n();
const localePath = useLocalePath();
const { find, loaded, pending, error, refresh } = useGuideRequests();

const id = computed(() => String(route.params.id));
// Captured once found, so sending the offer (which refreshes the list and may
// drop this request from it) doesn't swap the success card for "not found".
// The form/notice choice is also fixed at first sight for the same reason.
const kept = shallowRef<ReturnType<typeof find>>(null);
const showForm = ref(false);
const item = computed(() => find(id.value) ?? kept.value);
watch(
  () => find(id.value),
  (v) => {
    if (!v) return;
    if (!kept.value) showForm.value = v.status === "open";
    kept.value = v;
  },
  { immediate: true }
);

useSeoMeta({ title: () => item.value?.title || t("guide.requests.detail_title") });
</script>
