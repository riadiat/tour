<template>
  <div
    class="flex flex-col items-start gap-2 rounded-[20px] bg-primary-darkest p-5 text-start"
  >
    <p class="text-base font-bold text-white">{{ t("profile.help_title") }}</p>
    <p class="text-[13px] leading-relaxed text-white/80">
      {{ t("profile.help_text") }}
    </p>
    <button
      type="button"
      class="mt-1 rounded-xl border border-white/50 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/25"
    >
      {{ t("profile.help_cta") }}
    </button>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
</script>
