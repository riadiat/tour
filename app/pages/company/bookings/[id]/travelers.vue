<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader
      :title="t('company.travelers.crumb')"
      :subtitle="t('company.travelers.subtitle')"
      :breadcrumb="[
        { label: t('company.nav.bookings'), to: to('/bookings') },
        { label: `#${booking?.ref ?? id}`, to: to(`/bookings/${id}`) },
        { label: t('company.travelers.crumb') },
      ]"
    >
      <!-- "Remind customer" / "rooms" need endpoints (BACKEND_REQUESTS.md #20);
           only the export (local CSV of loaded rows) is offered. -->
      <template v-if="available" #actions>
        <CompanyButton variant="outline" :icon="mdiMicrosoftExcel" @click="exportCsv">{{ t("company.common.export_excel") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <!-- GET company/bookings/{code}/travelers isn't wired yet (see useCompanyBooking). -->
    <CompanyComingSoon v-if="!available" section />

    <template v-else>
      <CompanyDataTable :columns="columns" :rows="travelers" row-key="index" min-width="820px">
        <template #cell-name="{ value }">{{ value ?? "—" }}</template>
        <template #cell-idUploaded="{ value }">
          <span v-if="value" class="inline-flex items-center gap-1">
            <AppIcon :path="mdiCheck" :size="15" class="text-success-deep" />{{ t("company.travelers.uploaded") }}
          </span>
          <template v-else>—</template>
        </template>
        <template #cell-phone="{ value }"><span dir="ltr">{{ value ?? "—" }}</span></template>
        <template #cell-complete="{ value }">
          <CompanyStatusBadge
            :tone="value ? 'success' : 'danger'"
            :label="t(value ? 'company.travelers.complete' : 'company.travelers.incomplete')"
          />
        </template>
      </CompanyDataTable>

      <CompanyNotice tone="warning" :icon="mdiLockOutline">{{ t("company.travelers.privacy") }}</CompanyNotice>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiLockOutline, mdiMicrosoftExcel } from "@mdi/js";
import type { TableColumn } from "~/components/company/CompanyDataTable.vue";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const route = useRoute();
const { t } = useI18n();
const { to } = useCompanyDashboard();

const id = computed(() => String(route.params.id));
const { available, booking, travelers } = useCompanyBooking(id);

const columns = computed<TableColumn[]>(() => [
  { key: "index", label: "#", class: "w-12" },
  { key: "name", label: t("company.travelers.cols.name") },
  { key: "category", label: t("company.travelers.cols.category") },
  { key: "idUploaded", label: t("company.travelers.cols.id") },
  { key: "phone", label: t("company.travelers.cols.phone") },
  { key: "needs", label: t("company.travelers.cols.needs") },
  { key: "room", label: t("company.travelers.cols.room") },
  { key: "complete", label: t("company.travelers.cols.status") },
]);

function exportCsv() {
  downloadCsv(
    `travelers-${booking.value?.ref ?? id.value}.csv`,
    columns.value.map((c) => c.label),
    travelers.value.map((p) => [
      p.index,
      p.name,
      p.category,
      p.idUploaded ? t("company.travelers.uploaded") : "",
      p.phone,
      p.needs,
      p.room,
      t(p.complete ? "company.travelers.complete" : "company.travelers.incomplete"),
    ])
  );
}

useSeoMeta({ title: () => t("company.travelers.crumb") });
</script>
