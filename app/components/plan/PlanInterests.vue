<template>
  <section class="flex flex-col gap-4">
    <h3 class="text-lg font-bold text-fg">{{ t("plan.interests.label") }}</h3>

    <div class="flex flex-wrap gap-2.5">
      <PlanChip
        v-for="opt in interestOptions"
        :key="opt.value"
        :label="opt.label"
        :selected="form.interests.includes(opt.value)"
        @click="toggleInterest(opt.value)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, interestOptions, toggleInterest } = usePlanner();
</script>
