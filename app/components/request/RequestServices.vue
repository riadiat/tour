<template>
  <div class="flex flex-col gap-6">
    <!-- Services (multi-select chips). -->
    <div class="flex flex-wrap gap-2.5">
      <PlanChip
        v-for="opt in services"
        :key="opt.value"
        :label="opt.label"
        :selected="form.services.includes(String(opt.value))"
        @click="toggle('services', String(opt.value))"
      />
    </div>

    <!-- Optional free-text notes. -->
    <div class="flex flex-col gap-1.5">
      <label for="request-notes" class="text-sm font-semibold text-fg">
        {{ t("request.fields.notes") }}
      </label>
      <textarea
        id="request-notes"
        v-model="form.notes"
        rows="3"
        :placeholder="t('request.fields.notes_placeholder')"
        class="resize-none rounded-control border border-border bg-surface px-4 py-3 text-start text-sm leading-relaxed text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, services, toggle } = useTripRequest();
</script>
