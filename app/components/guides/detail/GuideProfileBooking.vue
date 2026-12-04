<template>
  <div class="rounded-card border border-border bg-surface p-5 shadow-card">
    <h2 class="text-start text-xl font-bold text-fg">{{ guide.bookingTitle }}</h2>

    <!-- Selectable guiding options: what it covers leads on the start edge,
         price trails on the end. -->
    <div class="mt-4 flex flex-col gap-2.5">
      <button
        v-for="opt in guide.options"
        :key="opt.id"
        type="button"
        class="flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-start transition"
        :class="
          selected === opt.id
            ? 'border-primary bg-primary/5 ring-1 ring-primary'
            : 'border-border hover:border-primary/40'
        "
        @click="selected = opt.id"
      >
        <span class="text-sm font-semibold text-fg">{{ opt.label }}</span>
        <span class="shrink-0 text-sm font-bold text-fg">{{ opt.priceLabel }}</span>
      </button>
    </div>

    <!-- Date picker -->
    <button
      type="button"
      class="mt-3 flex w-full items-center gap-2 rounded-control border border-border px-4 py-3 text-start text-sm text-fg-muted transition hover:border-primary/40"
    >
      <AppIcon :path="mdiCalendarBlankOutline" :size="18" class="shrink-0 text-fg-subtle" />
      <span>{{ t("guides.detail.choose_date") }} — {{ guide.availability }}</span>
    </button>

    <button
      type="button"
      class="mt-3 w-full rounded-control bg-primary py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      {{ t("guides.detail.book_now") }}
    </button>

    <p class="mt-4 text-center text-xs leading-relaxed text-fg-muted">
      {{ guide.priceNote }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { mdiCalendarBlankOutline } from "@mdi/js";
import type { GuideProfile } from "~/composables/useGuideProfile";

const props = defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();

// Default to the full-day option (the pre-selected one in the design).
const selected = ref(props.guide.options[1]?.id ?? props.guide.options[0]?.id ?? "");
</script>
