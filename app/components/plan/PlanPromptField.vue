<template>
  <section class="flex flex-col gap-2">
    <label :for="id" class="text-lg font-bold text-fg">
      {{ t("plan.form.prompt_label") }}
    </label>

    <div
      class="flex flex-col gap-3 rounded-surface border border-border bg-surface-muted p-4 transition focus-within:border-primary focus-within:shadow-focus-teal"
    >
      <textarea
        :id="id"
        v-model="form.prompt"
        rows="2"
        :placeholder="t('plan.form.prompt_placeholder')"
        class="w-full resize-none bg-transparent text-start text-base leading-relaxed text-fg outline-none placeholder:text-fg-subtle"
      />

      <!-- Quick-fill chips: label leads on the start edge, chips wrap after. -->
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm text-fg-subtle">{{ t("plan.form.try_label") }}</span>
        <PlanChip
          v-for="item in promptSuggestions"
          :key="item"
          :label="item"
          @click="applyPrompt(item)"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { form, promptSuggestions, applyPrompt } = usePlanner();
const id = useId();
</script>
