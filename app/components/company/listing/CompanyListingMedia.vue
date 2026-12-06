<template>
  <CompanySectionCard id="media" :index="index" :title="t('company.listing.steps_media')" class="scroll-mt-28">
    <label
      class="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-primary/60 px-4 py-8 text-center transition hover:bg-primary/5"
    >
      <AppIcon :path="mdiImagePlusOutline" :size="32" class="text-primary-deep" />
      <span class="text-sm font-semibold text-fg">{{ t("company.listing.media.cta") }}</span>
      <span class="text-xs text-fg-muted">{{ t("company.listing.media.hint") }}</span>
      <span v-if="count" class="text-xs font-semibold text-primary-deep">{{ t("company.listing.media.count", { count }) }}</span>
      <input type="file" accept="image/*" multiple class="sr-only" @change="onPick" />
    </label>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiImagePlusOutline } from "@mdi/js";

// Photo upload area for a listing. Upload transport is wired with the API.
defineProps<{ index: number }>();
const { t } = useI18n();

const count = ref(0);
const onPick = (e: Event) => (count.value = (e.target as HTMLInputElement).files?.length ?? 0);
</script>
