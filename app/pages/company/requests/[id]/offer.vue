<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader
      :title="t('company.offer.page_title')"
      :breadcrumb="[{ label: t('company.nav.requests'), to: requestsTo }, { label: item?.reference || `#${id}` }]"
    />

    <!-- POST company/requests/{id}/offers answered 404 / 405: not live yet. -->
    <CompanyComingSoon v-if="unavailable" section />

    <CompanyLoadState
      v-else-if="!item"
      :pending="loading"
      :error="!loading"
      :rows="2"
      row-class="h-[220px]"
      @retry="load"
    />

    <!-- Request on the start (right); the offer fills the end. -->
    <div v-else class="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <CompanySectionCard class="lg:sticky lg:top-8">
        <template #title>
          <div class="flex flex-col items-start gap-2">
            <h2 class="text-lg font-bold text-fg" dir="auto">{{ item.reference }}</h2>
            <div class="flex flex-wrap items-center gap-2">
              <CompanyStatusBadge v-if="item.type" :label="item.type.label" :tone="item.type.tone" />
              <CompanyStatusBadge :label="item.deadline.label" :tone="item.deadline.tone" />
            </div>
          </div>
        </template>

        <CompanyKeyValueList :rows="rows" />

        <div v-for="block in blocks" :key="block.label" class="mt-5 border-t border-border pt-4">
          <p class="mb-1.5 text-sm font-semibold text-fg">{{ block.label }}</p>
          <p class="whitespace-pre-line text-sm leading-6 text-fg-muted">{{ block.value }}</p>
        </div>
      </CompanySectionCard>

      <div class="lg:col-span-2">
        <GuideOfferForm
          v-if="item.canOffer"
          :request="item"
          :submit="(payload) => sendOffer(item!.id, payload)"
          :back-to="requestsTo"
          @sent="onSent"
          @unavailable="unavailable = true"
        />
        <CompanyNotice v-else :tone="item.status === 'closed' ? 'neutral' : 'success'">
          {{ t(`company.requests.notice.${item.status}`) }}
        </CompanyNotice>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { CompanyRequestItem } from "~/composables/useCompanyRequests";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();
const { find, fetchOne, sendOffer } = useCompanyRequests();

const id = computed(() => String(route.params.id));
const requestsTo = computed(() => to("/requests"));

// The single-request GET carries `idea` / `interests` the list doesn't; the
// list row is the fallback when it fails.
const item = shallowRef<CompanyRequestItem | null>(null);
const loading = ref(true);
const unavailable = ref(false);

async function load() {
  loading.value = true;
  item.value = (await fetchOne(id.value)) ?? find(id.value);
  loading.value = false;
}
onMounted(load);

const rows = computed<KeyValueRow[]>(() => {
  const r = item.value;
  if (!r) return [];
  return [
    { label: t("company.requests.col.destination"), value: r.destination },
    { label: t("company.requests.col.dates"), value: r.dates },
    { label: t("company.requests.col.people"), value: r.people },
    { label: t("company.requests.col.budget"), value: r.budget },
    { label: t("company.requests.f.services"), value: r.services },
    { label: t("company.requests.f.interests"), value: r.interests },
    { label: t("company.requests.col.deadline"), value: r.deadlineAt },
  ].filter((row) => row.value);
});

const blocks = computed(() =>
  [
    { label: t("company.requests.f.idea"), value: item.value?.idea ?? "" },
    { label: t("company.requests.f.notes"), value: item.value?.notes ?? "" },
  ].filter((b) => b.value)
);

function onSent() {
  return navigateTo({ path: requestsTo.value, query: { sent: "1" } });
}

useSeoMeta({ title: () => t("company.offer.page_title") });
</script>
