<template>
  <!-- Chip fields are vee-validate driven: render inside the page's useForm. -->
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.account.skills.title") }}</h2>

    <CompanyChipField
      name="specialties"
      multiple
      :check="false"
      :max="maxSpecialties"
      :options="specialties"
      :label="t('guide.account.skills.specialties')"
      :hint="maxSpecialties ? t('guide.account.skills.max', { n: maxSpecialties }) : undefined"
    />

    <CompanyChipField
      name="languages"
      multiple
      :check="false"
      :options="languages"
      :label="t('guide.account.skills.languages')"
    />
  </section>
</template>

<script setup lang="ts">
import type { Option } from "~/types";

defineProps<{
  specialties: Option[];
  languages: Option[];
  maxSpecialties?: number;
}>();

const { t } = useI18n();
</script>
