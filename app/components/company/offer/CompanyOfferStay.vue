<template>
  <CompanySectionCard :index="3" :title="t('company.offer.sections.stay')">
    <div class="flex flex-col gap-6">
      <div>
        <p class="mb-3 text-sm font-medium text-fg">{{ t("company.offer.stay_label") }}</p>
        <div class="flex items-center justify-between gap-3 rounded-xl border border-primary bg-primary/5 px-4 py-3">
          <div class="min-w-0">
            <p class="font-bold text-fg">{{ stay.name }}</p>
            <p class="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-fg-muted">
              {{ stay.meta }} ·
              <AppIcon :path="mdiStar" :size="13" class="text-warning" />
              {{ stay.rating }}
            </p>
          </div>
          <button type="button" class="shrink-0 text-sm font-semibold text-primary-deep hover:underline">
            {{ t("company.common.change") }}
          </button>
        </div>
      </div>

      <CompanyCheckField name="includes" :label="t('company.offer.includes_label')" :options="includeOptions" />

      <CompanyServicePicker name="services" :label="t('company.offer.services_label')" :services="services" />
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiStar } from "@mdi/js";
import type { ChoiceOption, OfferStay, PlatformService } from "~/types/company";

// Accommodation, what the offer includes, and optional platform services.
defineProps<{ stay: OfferStay; services: PlatformService[] }>();

const { t } = useI18n();

const INCLUDE_KEYS = ["stay", "transport", "guide", "tickets", "breakfast", "flights"] as const;
const includeOptions = computed<ChoiceOption[]>(() =>
  INCLUDE_KEYS.map((key) => ({ value: key, label: t(`company.offer.includes.${key}`) }))
);
</script>
