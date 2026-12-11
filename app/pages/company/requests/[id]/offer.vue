<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader
      :title="t('company.offer.page_title')"
      :breadcrumb="[{ label: t('company.nav.requests'), to: requestsTo }, { label: item?.reference || `#${id}` }]"
    />

    <!-- 404: not in the company's cities, or closed before it offered. -->
    <CompanyNotice v-if="notFound" tone="neutral">{{ t("company.requests.not_found") }}</CompanyNotice>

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

        <!-- The customer's name and number are never shared before booking. -->
        <p class="mt-5 border-t border-border pt-4 text-xs text-fg-muted">{{ t("company.requests.privacy") }}</p>
      </CompanySectionCard>

      <div class="flex flex-col gap-5 lg:col-span-2">
        <CompanyNotice v-if="sentOffer" tone="success">{{ t("company.offer.sent") }}</CompanyNotice>
        <CompanyOfferCard v-if="myOffer" :offer="myOffer" />

        <GuideOfferForm
          v-else-if="item.canOffer && canOperate"
          :request="item"
          :submit="submit"
          :back-to="requestsTo"
          @sent="onSent"
          @unavailable="notFound = true"
        />

        <CompanyNotice v-else-if="item.canOffer" tone="warning">
          {{ t(licenseExpired ? "company.requests.license_expired" : "company.requests.cannot_operate") }}
        </CompanyNotice>

        <CompanyNotice v-if="!sentOffer && (!item.canOffer || myOffer)" :tone="item.status === 'accepted' ? 'success' : 'neutral'">
          {{ t(`company.requests.notice.${item.status}`) }}
        </CompanyNotice>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import type { CompanyOfferItem } from "~/composables/useCompanyOffers";
import type { CompanyOfferPayload, CompanyRequestItem } from "~/composables/useCompanyRequests";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();
const { find, fetchOne, sendOffer } = useCompanyRequests();
const { canOperate, licenseExpired } = useCompanyProfile();

const id = computed(() => String(route.params.id));
const requestsTo = computed(() => to("/requests"));

// GET company/requests/{id} works before and after offering (with
// `my_offer`); the list row is the fallback when it fails for another reason.
const item = shallowRef<CompanyRequestItem | null>(null);
const loading = ref(true);
const notFound = ref(false);
/** Set from the 201 body right after sending. */
const sentOffer = shallowRef<CompanyOfferItem | null>(null);
const myOffer = computed(() => sentOffer.value ?? item.value?.myOffer ?? null);

async function load() {
  loading.value = true;
  const { item: one, status } = await fetchOne(id.value);
  item.value = one ?? find(id.value);
  notFound.value = !item.value && status === 404;
  loading.value = false;
}
onMounted(load);

async function submit(payload: CompanyOfferPayload) {
  sentOffer.value = await sendOffer(id.value, payload);
  // sendOffer already cleared the cached lists; refetch the detail too so
  // offers_count / my_offer / can_offer follow the new offer (no skeleton).
  const { item: fresh } = await fetchOne(id.value);
  if (fresh) item.value = fresh;
}

const rows = computed<KeyValueRow[]>(() => {
  const r = item.value;
  if (!r) return [];
  return [
    { label: t("company.requests.col.destination"), value: r.destination },
    { label: t("company.requests.col.dates"), value: r.dates },
    { label: t("company.requests.f.duration"), value: r.durationDays ? t("company.offers.days", { n: r.durationDays }, r.durationDays) : "" },
    { label: t("company.requests.col.people"), value: r.people },
    { label: t("company.requests.col.budget"), value: r.budget },
    { label: t("company.requests.f.services"), value: r.services },
    { label: t("company.requests.f.interests"), value: r.interests },
    { label: t("company.requests.f.contact"), value: r.contactMethod },
    { label: t("company.requests.f.offers_count"), value: r.offersCount != null ? String(r.offersCount) : "" },
    { label: t("company.requests.col.deadline"), value: r.status === "open" ? r.deadlineAt : "" },
  ].filter((row) => row.value);
});

const blocks = computed(() =>
  [
    { label: t("company.requests.f.idea"), value: item.value?.idea ?? "" },
    { label: t("company.requests.f.notes"), value: item.value?.notes ?? "" },
  ].filter((b) => b.value)
);

/**
 * The 201 body carries the whole offer: show it here. An older API answering
 * only `{ id, total_price }` goes back to the list with the confirmation.
 */
function onSent() {
  if (!sentOffer.value) return navigateTo({ path: requestsTo.value, query: { sent: "1" } });
}

useSeoMeta({ title: () => t("company.offer.page_title") });
</script>
