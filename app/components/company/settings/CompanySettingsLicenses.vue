<template>
  <CompanyLinkCard :title="t('company.settings.sections.licenses')" :link-label="`+ ${t('company.settings.upload_doc')}`" :link-to="helpTo">
    <p v-if="!items.length" class="text-sm text-fg-muted">{{ t("company.settings.no_licenses") }}</p>

    <ul v-else class="flex flex-col gap-3">
      <!-- Document on the start edge, view / renew on the end. -->
      <li
        v-for="doc in items"
        :key="doc.key"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border px-4 py-3"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <p class="text-[15px] font-bold text-fg">{{ doc.title }}</p>
            <CompanyStatusBadge :label="doc.status.label" :tone="doc.status.tone" />
          </div>
          <p v-if="doc.meta" class="mt-0.5 text-xs text-fg-muted">{{ doc.meta }}</p>
        </div>
        <CompanyButton v-if="doc.expiring" variant="outline" :to="helpTo">{{ t("company.settings.renew") }}</CompanyButton>
        <a v-else-if="doc.url" :href="doc.url" target="_blank" rel="noopener" class="text-sm font-semibold text-primary hover:text-primary-deep">
          {{ t("company.settings.view") }}
        </a>
      </li>
    </ul>

    <CompanyNotice tone="info">{{ t("company.settings.license_note") }}</CompanyNotice>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { CompanyLicense } from "~/composables/useCompanySettings";

// Licences are managed by the admin: renewing or adding one goes to support.
defineProps<{ items: CompanyLicense[] }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
const helpTo = computed(() => to("/help"));
</script>
