<template>
  <div
    class="flex flex-col items-start gap-2 rounded-panel bg-primary-darkest p-5 text-start"
  >
    <p class="text-base font-bold text-white">{{ t("profile.help_title") }}</p>
    <p class="text-meta leading-relaxed text-white/80">
      {{ t("profile.help_text") }}
    </p>
    <!-- Opens the help section with a new ticket (SupportCenter reads ?ticket). -->
    <NuxtLink
      :to="{ query: { section: 'help', ticket: 'new' } }"
      class="mt-1 rounded-xl border border-white/50 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/25"
    >
      {{ t("profile.help_cta") }}
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
</script>
