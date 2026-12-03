<template>
  <button
    type="button"
    class="mx-auto flex items-center gap-1.5 text-[13px] font-semibold text-[#6a7282] transition hover:text-[#101828]"
  >
    <AppIcon :path="mdiContentSaveOutline" :size="16" />
    {{ t("auth.save_later") }}
  </button>
</template>

<script setup lang="ts">
import { mdiContentSaveOutline } from "@mdi/js";
const { t } = useI18n();
</script>
