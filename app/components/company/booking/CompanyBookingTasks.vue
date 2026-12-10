<template>
  <CompanySectionCard :title="t('company.booking.tasks_title')">
    <ul class="flex flex-col gap-3">
      <li
        v-for="task in tasks"
        :key="task.id"
        class="flex items-center gap-4 rounded-xl px-4 py-3.5"
        :class="task.done ? 'bg-success/10' : 'bg-surface-muted'"
      >
        <AppIcon
          :path="task.done ? mdiCheck : mdiCircleOutline"
          :size="18"
          class="shrink-0"
          :class="task.done ? 'text-success-deep' : 'text-fg-muted'"
        />
        <div class="min-w-0 flex-1">
          <p class="font-bold" :class="task.done ? 'text-success-deep' : 'text-fg'">{{ task.title }}</p>
          <p class="mt-0.5 text-meta text-fg-muted">{{ task.detail }}</p>
        </div>
        <span v-if="task.done" class="shrink-0 text-sm font-semibold text-success-deep">{{ t("company.booking.task_done") }}</span>
        <NuxtLink
          v-else-if="actions[task.id]"
          :to="actions[task.id]"
          class="shrink-0 text-sm font-semibold text-primary-deep hover:underline"
        >
          {{ t("company.booking.task_action") }}
        </NuxtLink>
        <button v-else type="button" class="shrink-0 text-sm font-semibold text-primary-deep hover:underline">
          {{ t("company.booking.task_action") }}
        </button>
      </li>
    </ul>
  </CompanySectionCard>
</template>

<script setup lang="ts">
import { mdiCheck, mdiCircleOutline } from "@mdi/js";
import type { BookingTask } from "~/types/company";

// Pre-trip checklist. `actions` maps a task id to the route that resolves it.
withDefaults(defineProps<{ tasks: BookingTask[]; actions?: Record<string, string> }>(), {
  actions: () => ({}),
});

const { t } = useI18n();
</script>
