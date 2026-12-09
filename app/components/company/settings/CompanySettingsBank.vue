<template>
  <CompanyLinkCard :title="t('company.settings.sections.bank')" :link-label="t('company.common.change')" :link-to="to('/help')">
    <div v-if="bank" class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[15px] font-bold text-fg">{{ bank.name }}</p>
        <p class="text-xs text-fg-muted">
          <template v-if="bank.holder">{{ t("company.settings.bank_holder", { name: bank.holder }) }} · </template>
          <span dir="ltr">{{ bank.iban }}</span>
        </p>
      </div>
      <CompanyStatusBadge v-if="bank.verified" :label="t('company.settings.license.verified')" tone="success" />
    </div>
    <p v-else class="text-sm text-fg-muted">{{ t("company.settings.no_bank") }}</p>
    <p class="text-xs text-fg-muted">{{ t("company.settings.payout_note") }}</p>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { CompanyProfile } from "~/composables/useCompanySettings";

defineProps<{ bank: CompanyProfile["bank"] }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
