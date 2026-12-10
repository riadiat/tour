<template>
  <div class="flex flex-col gap-6">
    <!-- Budget range. "From" leads on the start edge (right in RTL). -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <RequestField
        v-model="form.budgetFrom"
        field="budgetFrom"
        :label="t('request.fields.budget_from')"
        :options="budgetOptions"
        :empty-label="t('request.fields.not_set')"
        :error="errors.budgetFrom"
      />
      <!-- "To" only offers amounts ≥ "from". -->
      <RequestField
        v-model="form.budgetTo"
        field="budgetTo"
        :label="t('request.fields.budget_to')"
        :options="budgetToOptions"
        :empty-label="t('request.fields.not_set')"
        :error="errors.budgetTo"
      />
    </div>

    <!-- Interests (multi-select chips). -->
    <div class="flex flex-col gap-3">
      <h3 class="text-sm font-semibold text-fg">{{ t("request.fields.interests") }}</h3>
      <div class="flex flex-wrap gap-2.5" data-field="interests">
        <PlanChip
          v-for="opt in interests"
          :key="opt.value"
          :label="opt.label"
          :selected="form.interests.includes(String(opt.value))"
          @click="toggle('interests', String(opt.value))"
        />
      </div>
      <p v-if="errors.interests" class="text-xs text-danger-deep">{{ errors.interests }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, errors, budgetOptions, budgetToOptions, interests, toggle } = useTripRequest();
</script>
