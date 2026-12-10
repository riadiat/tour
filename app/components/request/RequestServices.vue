<template>
  <div class="flex flex-col gap-6">
    <!-- Services (multi-select chips). -->
    <div class="flex flex-wrap gap-2.5" data-field="services">
      <PlanChip
        v-for="opt in services"
        :key="opt.value"
        :label="opt.label"
        :selected="form.services.includes(String(opt.value))"
        @click="toggle('services', String(opt.value))"
      />
    </div>
    <p v-if="errors.services" class="-mt-4 text-xs text-danger-deep">{{ errors.services }}</p>

    <!-- Optional free-text notes. -->
    <div class="flex flex-col gap-1.5">
      <label for="request-notes" class="text-sm font-semibold text-fg">
        {{ t("request.fields.notes") }}
      </label>
      <textarea
        id="request-notes"
        v-model="form.notes"
        data-field="notes"
        rows="3"
        :placeholder="t('request.fields.notes_placeholder')"
        class="resize-none rounded-control border bg-surface px-4 py-3 text-start text-sm leading-relaxed text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
        :class="errors.notes ? 'border-danger' : 'border-border'"
      />
      <p v-if="errors.notes" class="text-xs text-danger-deep">{{ errors.notes }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, errors, services, toggle } = useTripRequest();
</script>
