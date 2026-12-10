<template>
  <header class="text-start">
    <h1 class="text-3xl font-bold text-primary-darkest">
      {{ t("profile.greeting", { name: shown }) }}
    </h1>
    <p class="mt-1 text-base text-fg-muted">{{ t("profile.greeting_sub") }}</p>
  </header>
</template>

<script setup lang="ts">
// `full`: a company's trade name ("شركة رحلات نجد") is shown whole.
const props = defineProps<{ name: string; full?: boolean }>();

const { t } = useI18n();

// A person is greeted by their first name only (e.g. "أهلاً سارة 👋").
const shown = computed(() => (props.full ? props.name.trim() : props.name.trim().split(/\s+/)[0]));
</script>
