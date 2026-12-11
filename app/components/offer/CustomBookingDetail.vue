<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader
      :title="booking?.title || t('cycle.booking_title')"
      :breadcrumb="[{ label: t('cycle.bookings_title'), to: basePath }, { label: code }]"
    />

    <CompanyLoadState :pending="pending && !booking" :error="error && !booking" :rows="1" row-class="h-[320px]" @retry="refresh()">
      <CustomBookingCard v-if="booking" :booking="booking" viewer="provider" />
      <div
        v-else
        class="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-surface px-6 py-14 text-center"
      >
        <p class="text-lg text-fg-muted">{{ t("cycle.not_found") }}</p>
        <CompanyButton :to="basePath" variant="outline">{{ t("cycle.back") }}</CompanyButton>
      </div>
    </CompanyLoadState>
  </div>
</template>

<script setup lang="ts">
// One custom trip for the guide / company (read only).
const props = defineProps<{ scope: "guide" | "company"; basePath: string }>();

const { t } = useI18n();
const route = useRoute();
const code = computed(() => String(route.params.code));

const { data: booking, pending, error, refresh } = useCustomBooking(props.scope, code);

useSeoMeta({ title: () => booking.value?.title || t("cycle.booking_title") });
</script>
