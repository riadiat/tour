<template>
  <nav
    class="border-b border-border bg-surface"
    :aria-label="t('legal.common.breadcrumb_home')"
  >
    <div class="mx-auto flex max-w-container items-center gap-2 px-4 py-4 text-sm md:px-8 lg:px-12">
      <NuxtLink
        :to="localePath('/')"
        class="text-fg transition hover:text-primary"
      >
        {{ t("legal.common.breadcrumb_home") }}
      </NuxtLink>
      <AppIcon
        :path="mdiChevronLeft"
        :size="16"
        class="text-fg-subtle ltr:rotate-180"
      />
      <span class="text-fg-muted" aria-current="page">{{ current }}</span>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

defineProps<{ current: string }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
