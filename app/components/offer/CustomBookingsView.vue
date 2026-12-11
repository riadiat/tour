<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="t('cycle.bookings_title')" :subtitle="t('cycle.bookings_subtitle')" />

    <CompanyChipTabs v-model="tab" :options="tabs" />

    <CompanyLoadState
      :pending="pending && !loaded"
      :error="error && !loaded"
      :empty="!items.length"
      :empty-text="t(`cycle.empty.${tab}`)"
      :rows="2"
      row-class="h-[220px]"
      @retry="refresh()"
    >
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <CustomBookingCard
          v-for="b in items"
          :key="b.code"
          :booking="b"
          viewer="provider"
          :detail-to="`${basePath}/${encodeURIComponent(b.code)}`"
        />
      </div>
    </CompanyLoadState>
  </div>
</template>

<script setup lang="ts">
// Guide / company list of custom trips (read only), one `?status=` per tab.
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import { PROVIDER_BOOKING_TABS } from "~/composables/useCustomBookings";

type Tab = (typeof PROVIDER_BOOKING_TABS)[number];

const props = defineProps<{
  scope: "guide" | "company";
  /** Locale-prefixed list path; a booking opens at `${basePath}/{code}`. */
  basePath: string;
}>();

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const tab = computed<Tab>({
  get: () => {
    const q = route.query.status;
    return PROVIDER_BOOKING_TABS.includes(q as Tab) ? (q as Tab) : "all";
  },
  set: (v) => router.replace({ query: { ...route.query, status: v === "all" ? undefined : v } }),
});

const { items, counts, loaded, pending, error, refresh } = useCustomBookings(props.scope, tab);

const tabs = computed<ChipTab<Tab>[]>(() =>
  PROVIDER_BOOKING_TABS.map((v) => ({
    value: v,
    label: t(`cycle.tabs.${v}`),
    badge: counts.value[v] || undefined,
  }))
);
</script>
