<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader
      :title="booking.title"
      :subtitle="booking.meta"
      :breadcrumb="[{ label: t('company.nav.bookings'), to: to('/bookings') }, { label: `#${booking.ref}` }]"
    >
      <template #badge>
        <CompanyStatusBadge :label="booking.status.label" :tone="booking.status.tone" />
      </template>
      <template #actions>
        <CompanyButton>{{ t("company.booking.edit_program") }}</CompanyButton>
        <CompanyButton variant="outline" :icon="mdiMessageTextOutline">{{ t("company.booking.message_customer") }}</CompanyButton>
        <CompanyButton variant="danger">{{ t("company.booking.cancel") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyBookingStepper :steps="booking.steps" :label="t('company.booking.steps_label')" />

    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div class="flex min-w-0 flex-col gap-5">
        <CompanyBookingTasks :tasks="booking.tasks" :actions="{ travelers: travelersTo }" />

        <CompanySectionCard :title="t('company.booking.program_title')">
          <ul class="flex flex-col gap-2.5 text-sm text-fg">
            <li v-for="line in booking.program" :key="line">{{ line }}</li>
          </ul>
        </CompanySectionCard>
      </div>

      <aside class="flex flex-col gap-5">
        <CompanyBookingAmounts :payout="payout" :deposit-rate="booking.depositRate" />
        <CompanySectionCard :title="t('company.booking.customer_title')">
          <CompanyKeyValueList :rows="customerRows" />
        </CompanySectionCard>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMessageTextOutline } from "@mdi/js";

definePageMeta({ layout: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();

const id = computed(() => String(route.params.id));
const { booking, payout } = useCompanyBooking(id);
const travelersTo = computed(() => to(`/bookings/${id.value}/travelers`));

const customerRows = computed(() => [
  { label: t("company.booking.customer.name"), value: booking.value.customer.name },
  { label: t("company.booking.customer.phone"), value: booking.value.customer.phone },
  { label: t("company.booking.customer.contact"), value: booking.value.customer.contact },
]);

useSeoMeta({ title: () => booking.value.title });
</script>
