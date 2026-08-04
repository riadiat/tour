<template>
  <button
    type="button"
    class="flex h-10 w-10 items-center justify-center rounded-full text-fg-muted transition hover:bg-primary/10 hover:text-primary-deep"
    :aria-label="t('actions.toggle_theme')"
    :aria-pressed="isDark"
    @click="toggle"
  >
    <AppIcon :path="isDark ? mdiWeatherSunny : mdiWeatherNight" :size="20" />
  </button>
</template>

<script setup lang="ts">
import { mdiWeatherSunny, mdiWeatherNight } from "@mdi/js";

const { t } = useI18n();
const { isDark, toggle } = useTheme();
</script>
