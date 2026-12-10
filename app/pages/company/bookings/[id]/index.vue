<template>
  <div class="flex flex-col gap-5">
    <template v-if="booking">
      <CompanyPageHeader
        :title="booking.title"
        :subtitle="booking.meta"
        :breadcrumb="[{ label: t('company.nav.bookings'), to: to('/bookings') }, { label: `#${booking.ref}` }]"
      >
        <template #badge>
          <CompanyStatusBadge :label="booking.status.label" :tone="booking.status.tone" />
        </template>
        <template #actions>
          <CompanyButton variant="outline" @click="messageOpen = true">{{ t("company.booking.message.action") }}</CompanyButton>
        </template>
      </CompanyPageHeader>

      <CompanyBookingStepper :steps="booking.steps" :label="t('company.booking.steps_label')" />

      <!-- Two columns only from xl: below that the company sidebar leaves too
           little room for a 1fr + 340px split, so the aside stacks under the
           main column instead of squeezing it. -->
      <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div class="flex min-w-0 flex-col gap-5">
          <CompanyBookingTasks :tasks="booking.tasks" :actions="{ travelers: travelersTo }" />

          <CompanySectionCard :title="t('company.booking.program_title')">
            <ul class="flex flex-col gap-2.5 text-sm text-fg">
              <li v-for="line in booking.program" :key="line">{{ line }}</li>
            </ul>
          </CompanySectionCard>
        </div>

        <aside class="flex min-w-0 flex-col gap-5">
          <CompanyBookingAmounts v-if="payout" :payout="payout" :deposit-rate="booking.depositRate" />
          <CompanySectionCard :title="t('company.booking.customer_title')">
            <CompanyKeyValueList :rows="customerRows" />
          </CompanySectionCard>
        </aside>
      </div>
    </template>

    <!-- GET company/bookings/{code} isn't wired yet (see useCompanyBooking):
         no sample booking, reference or amounts are shown. -->
    <template v-else>
      <CompanyPageHeader
        :title="t('company.booking.title')"
        :breadcrumb="[{ label: t('company.nav.bookings'), to: to('/bookings') }, { label: `#${id}` }]"
      >
        <template #actions>
          <CompanyButton variant="outline" @click="messageOpen = true">{{ t("company.booking.message.action") }}</CompanyButton>
        </template>
      </CompanyPageHeader>
      <CompanyComingSoon section />
    </template>

    <CompanyBookingMessageDialog :code="messageOpen ? id : null" @close="messageOpen = false" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();

const id = computed(() => String(route.params.id));
const { booking, payout } = useCompanyBooking(id);
const messageOpen = ref(false);
const travelersTo = computed(() => to(`/bookings/${id.value}/travelers`));

const customerRows = computed(() =>
  booking.value
    ? [
        { label: t("company.booking.customer.name"), value: booking.value.customer.name },
        { label: t("company.booking.customer.phone"), value: booking.value.customer.phone },
        { label: t("company.booking.customer.contact"), value: booking.value.customer.contact },
      ]
    : []
);

useSeoMeta({ title: () => booking.value?.title ?? t("company.booking.title") });
</script>
