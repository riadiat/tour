<template>
  <CompanyLinkCard :title="t('company.settings.sections.team')" :link-label="`+ ${t('company.settings.invite')}`" :link-to="to('/help')">
    <ul class="flex flex-col divide-y divide-border">
      <!-- Member on the start edge, edit on the end. -->
      <li v-for="m in members" :key="m.id" class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
        <div class="min-w-0">
          <p class="text-sm font-bold text-fg">{{ m.name }}</p>
          <p v-if="m.role" class="text-xs text-fg-muted">{{ m.role }}</p>
        </div>
        <NuxtLink :to="to('/help')" class="text-sm font-semibold text-primary hover:text-primary-deep">{{ t("company.settings.edit") }}</NuxtLink>
      </li>
    </ul>
    <p class="text-xs text-fg-muted">{{ t("company.settings.team_note") }}</p>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import type { CompanyMember } from "~/composables/useCompanySettings";

// Team members can't be managed through the API yet: changes go to support.
defineProps<{ members: CompanyMember[] }>();
const { t } = useI18n();
const { to } = useCompanyDashboard();
</script>
