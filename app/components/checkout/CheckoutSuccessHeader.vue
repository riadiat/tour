<template>
  <!-- Centered success hero: a teal check medallion, the confirmation headline,
       and a reassurance line telling the user where their ticket was sent. -->
  <div class="flex flex-col items-center gap-3 py-8 text-center">
    <span
      class="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary-deep"
    >
      <AppIcon :path="mdiCheck" :size="40" />
    </span>
    <h1 class="text-3xl font-bold text-primary-deep sm:text-4xl">
      {{ t("checkout.confirmed.title") }}
    </h1>
    <p class="max-w-xl text-base text-fg-muted">
      {{ t("checkout.confirmed.subtitle") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const { t } = useI18n();
</script>
