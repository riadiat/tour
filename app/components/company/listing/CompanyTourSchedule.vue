<template>
  <CompanySectionCard id="schedule" :index="3" :title="t('company.listing.tour.steps.schedule')" class="scroll-mt-28">
    <ul class="flex flex-col gap-2.5">
      <li
        v-for="(field, i) in fields"
        :key="field.key"
        class="grid grid-cols-2 items-center gap-3 rounded-xl bg-danger/5 px-4 py-3 transition focus-within:ring-2 focus-within:ring-primary-fill sm:grid-cols-[1fr_90px_140px_auto]"
      >
        <input
          v-model="field.value.date"
          class="col-span-2 min-w-0 bg-transparent text-sm font-bold text-fg outline-none sm:col-span-1"
          :aria-label="t('company.listing.tour.date')"
          :placeholder="t('company.listing.tour.date')"
        />
        <label class="flex items-center gap-1 text-xs text-fg-muted">
          <input v-model.number="field.value.seats" type="number" min="1" class="w-10 bg-transparent text-sm text-fg outline-none" />
          {{ t("company.listing.tour.seats") }}
        </label>
        <label class="flex items-center gap-1 text-sm font-bold text-fg">
          <input v-model.number="field.value.price" type="number" min="0" class="w-14 bg-transparent outline-none" />
          <span class="font-normal text-fg-muted">{{ t("tours.currency") }} {{ t("tours.per_person") }}</span>
        </label>
        <button type="button" class="justify-self-end text-xs font-semibold text-danger-deep hover:underline" @click="remove(i)">
          {{ t("company.common.delete") }}
        </button>
      </li>
    </ul>

    <CompanyDashedButton class="mt-3" @click="addDate">+ {{ t("company.listing.tour.add_date") }}</CompanyDashedButton>

    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <AppTextField name="groupPrice" type="number" :label="t('company.listing.tour.fields.group_price')">
        <template #suffix><span class="text-sm">{{ t("tours.currency") }}</span></template>
      </AppTextField>
      <AppTextField name="childPrice" type="number" :label="t('company.listing.tour.fields.child_price')">
        <template #suffix><span class="text-sm">{{ t("tours.currency") }}</span></template>
      </AppTextField>
    </div>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { useFieldArray } from "vee-validate";
import type { TourDate } from "~/types/company";

// Scheduled departures (editable rows) plus group/child pricing.
const { t } = useI18n();
const { fields, push, remove } = useFieldArray<TourDate>("dates");

const addDate = () => push({ id: crypto.randomUUID(), date: "", seats: 14, price: fields.value[0]?.value.price ?? 0 });
</script>
