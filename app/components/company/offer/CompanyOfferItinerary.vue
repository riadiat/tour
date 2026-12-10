<template>
  <CompanySectionCard :index="2" :title="t('company.offer.sections.program')">
    <ol class="flex flex-col gap-3">
      <li
        v-for="(field, i) in fields"
        :key="field.key"
        class="group flex items-center gap-3 rounded-xl bg-surface-muted px-4 py-3 focus-within:ring-2 focus-within:ring-primary-fill"
      >
        <span class="shrink-0 text-sm font-bold text-primary-deep">{{ t("company.offer.day", { n: i + 1 }) }}</span>
        <input
          v-model="field.value"
          type="text"
          class="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none"
          :aria-label="t('company.offer.day', { n: i + 1 })"
        />
        <button
          v-if="fields.length > 1"
          type="button"
          class="grid size-7 shrink-0 place-items-center rounded-full text-fg-muted opacity-0 transition hover:bg-danger/10 hover:text-danger-deep focus:opacity-100 group-hover:opacity-100 max-md:opacity-100 relative before:absolute before:-inset-2 before:content-['']"
          :aria-label="t('company.common.remove')"
          @click="remove(i)"
        >
          <AppIcon :path="mdiClose" :size="16" />
        </button>
      </li>
    </ol>

    <CompanyDashedButton class="mt-3" @click="push('')">{{ t("company.offer.add_day") }}</CompanyDashedButton>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";
import { useFieldArray } from "vee-validate";

// Day-by-day program: an editable list bound to the `days` form array.
const { t } = useI18n();
const { fields, push, remove } = useFieldArray<string>("days");
</script>
