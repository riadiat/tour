<template>
  <header class="text-start">
    <h1 class="text-3xl font-bold text-primary-darkest">
      {{ t("profile.greeting", { name: firstName }) }}
    </h1>
    <p class="mt-1 text-base text-fg-muted">{{ t("profile.greeting_sub") }}</p>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string }>();

const { t } = useI18n();

// The greeting uses the first name only (e.g. "أهلاً سارة 👋").
const firstName = computed(() => props.name.trim().split(/\s+/)[0]);
</script>
