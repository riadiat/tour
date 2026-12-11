<template>
  <CompanyLinkCard :title="t('company.settings.sections.licenses')" :link-label="`+ ${t('company.settings.upload_doc')}`" :link-to="helpTo">
    <!-- Licence numbers + expiry, with the API's licence status. -->
    <div v-if="license" class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-ui font-bold text-fg">{{ t("company.settings.license.tourism") }}</p>
          <CompanyStatusBadge :label="license.status.label" :tone="license.status.tone" />
        </div>
        <p class="mt-0.5 text-xs text-fg-muted">
          <template v-if="license.tourism">{{ t("company.settings.license.number", { n: license.tourism }) }}</template>
          <template v-if="license.expiresAt"> · {{ t("company.settings.license.valid_until", { date: license.expiresAt }) }}</template>
        </p>
        <p v-if="license.cr" class="mt-0.5 text-xs text-fg-muted">
          {{ t("company.settings.license.cr") }} · {{ t("company.settings.license.number", { n: license.cr }) }}
        </p>
      </div>
      <CompanyButton v-if="license.attention && renewalUnavailable" variant="outline" :to="helpTo">{{ t("company.settings.renew") }}</CompanyButton>
    </div>

    <!-- Renewal request + its review state (GET/POST company/license). -->
    <LicenseRenewal scope="company" />

    <p v-if="!license && !documents.length" class="text-sm text-fg-muted">{{ t("company.settings.no_licenses") }}</p>

    <!-- Registration files: signed links, valid 30 minutes from page load. -->
    <ul v-if="documents.length" class="flex flex-col gap-3">
      <li
        v-for="doc in documents"
        :key="doc.id"
        class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <p class="text-ui font-bold text-fg">{{ doc.label }}</p>
            <CompanyStatusBadge v-if="doc.status" :label="doc.status.label" :tone="doc.status.tone" />
          </div>
          <p class="mt-0.5 text-xs text-fg-muted">
            <span v-if="doc.fileName" dir="ltr">{{ doc.fileName }}</span>
            <template v-if="doc.size"> · <span dir="ltr">{{ doc.size }}</span></template>
            <template v-if="doc.uploadedAt"> · {{ t("company.settings.uploaded_at", { date: doc.uploadedAt }) }}</template>
          </p>
        </div>
        <button
          v-if="doc.url"
          type="button"
          class="text-sm font-semibold text-primary-deep hover:underline"
          @click="open(doc.url)"
        >
          {{ t("company.settings.view") }}
        </button>
      </li>
    </ul>

    <CompanyNotice tone="info">{{ t("company.settings.license_note") }}</CompanyNotice>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { CompanyDocument, CompanyLicenseInfo } from "~/composables/useCompanySettings";

// Licences are reviewed by the admin: a renewal is sent here (company/license)
// and stays pending until approved; other uploads still go to support.
const props = defineProps<{ license: CompanyLicenseInfo | null; documents: CompanyDocument[]; loadedAt: number }>();
const emit = defineEmits<{ refresh: [] }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
const helpTo = computed(() => to("/help"));
// Until the renewal endpoint is live, "renew" still leads to support.
const { unavailable: renewalUnavailable } = useProviderLicense("company");

/** Signed links expire after 30 minutes; past that, reload the profile for fresh ones first. */
const LINK_TTL = 25 * 60 * 1000;
function open(url: string) {
  if (Date.now() - props.loadedAt > LINK_TTL) {
    emit("refresh");
    return;
  }
  window.open(url, "_blank", "noopener");
}
</script>
