<template>
  <section class="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
    <!-- Title leads on the start (right); tabs sit on the end. -->
    <div class="flex flex-wrap items-center justify-between gap-3 pb-2">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("profile.bookings_title") }}
      </h2>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="(tab, i) in tabs"
          :key="i"
          type="button"
          class="rounded-full px-4 py-2 text-sm transition"
          :class="
            tab.active
              ? 'bg-primary-darkest font-bold text-white'
              : 'bg-bg text-fg hover:bg-border'
          "
          @click="tab.value && emit('select', tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <ul class="divide-y divide-border">
      <li
        v-for="booking in bookings"
        :key="booking.id"
        class="flex items-center gap-3 py-4 sm:gap-4"
      >
        <NuxtImg
          :src="booking.image"
          :alt="booking.title"
          width="96"
          height="72"
          class="h-16 w-20 shrink-0 rounded-xl object-cover sm:h-[72px] sm:w-24"
        />

        <!-- Title + status + date, right-aligned and free to grow. -->
        <div class="min-w-0 flex-1 text-start">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="font-bold text-primary-darkest">{{ booking.title }}</h3>
            <span
              class="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold"
              :class="statusClass(booking.statusTone)"
            >
              {{ booking.status }}
            </span>
          </div>
          <p class="mt-1 text-sm text-fg-muted">{{ booking.meta }}</p>
        </div>

        <!-- Price + action: inline on wide rows, stacked on narrow ones. -->
        <div
          class="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4"
        >
          <span class="font-bold text-fg">{{ booking.price }}</span>
          <button
            type="button"
            class="whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition"
            :class="
              booking.actionPrimary
                ? 'bg-accent font-bold text-white hover:brightness-105'
                : 'border border-primary text-primary-deep hover:bg-primary/10'
            "
          >
            {{ booking.actionLabel }}
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { Booking, BookingStatusTone, BookingTab } from "~/composables/useProfile";

defineProps<{ tabs: BookingTab[]; bookings: Booking[] }>();

const emit = defineEmits<{ select: [value: string] }>();

const { t } = useI18n();

function statusClass(tone: BookingStatusTone) {
  return {
    confirmed: "bg-primary/10 text-primary-deep",
    pending: "bg-accent/10 text-accent",
    neutral: "bg-bg text-fg-muted",
  }[tone];
}
</script>
