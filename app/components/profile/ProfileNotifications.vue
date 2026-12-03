<template>
  <section
    class="flex h-full flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <h2 class="text-xl font-bold text-primary-darkest">
      {{ t("profile.notifications_title") }}
    </h2>

    <!-- Each row: label on the start (right), switch on the end. -->
    <div
      v-for="item in items"
      :key="item.id"
      class="flex items-center justify-between gap-3"
    >
      <div class="text-start">
        <p class="text-[15px] font-semibold text-fg">{{ item.title }}</p>
        <p class="text-[13px] text-fg-muted">{{ item.meta }}</p>
      </div>

      <AppToggle
        :model-value="state[item.id]"
        :disabled="item.locked"
        @update:model-value="(v: boolean) => (state[item.id] = v)"
      />
    </div>

    <p class="mt-auto pt-1 text-xs text-fg-muted">
      {{ t("profile.notifications_note") }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { NotificationPref } from "~/composables/useProfile";

const props = defineProps<{ items: NotificationPref[] }>();

const { t } = useI18n();

// Local switch state, seeded from the sample data. Locked rows stay on (the
// disabled switch blocks changes anyway).
const state = reactive<Record<string, boolean>>(
  Object.fromEntries(props.items.map((i) => [i.id, i.enabled]))
);
</script>
