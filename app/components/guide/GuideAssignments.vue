<template>
  <section class="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
    <h2 class="pb-2 text-xl font-bold text-primary-darkest text-start">
      {{ t("guide.assignments_title") }}
    </h2>

    <ul class="divide-y divide-border">
      <li
        v-for="request in requests"
        :key="request.id"
        class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <!-- Title + company + facts lead on the start (right). -->
        <div class="min-w-0 text-start">
          <h3 class="font-bold text-primary-darkest">{{ request.title }}</h3>
          <p class="mt-1 text-sm text-fg-muted">
            {{ request.group }} · {{ request.meta }}
          </p>
        </div>

        <!-- Accept / decline trail on the end (left). -->
        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-105"
          >
            {{ t("guide.accept") }}
          </button>
          <button
            type="button"
            class="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-fg transition hover:bg-bg"
          >
            {{ t("guide.decline") }}
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { GuideAssignment } from "~/composables/useGuideDashboard";

defineProps<{ requests: GuideAssignment[] }>();

const { t } = useI18n();
</script>
