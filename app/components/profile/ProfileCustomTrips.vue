<template>
  <!-- "My custom trips": bookings created by accepting an offer. -->
  <section class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">{{ t("cycle.my_trips_title") }}</h2>
      <div class="flex flex-wrap items-center gap-2" role="tablist">
        <button
          v-for="v in MY_BOOKING_TABS"
          :key="v"
          type="button"
          role="tab"
          :aria-selected="v === tab"
          class="rounded-full px-4 py-2 text-sm transition"
          :class="v === tab ? 'bg-primary-darkest font-bold text-white' : 'bg-bg text-fg hover:bg-border'"
          @click="tab = v"
        >
          {{ t(`cycle.my_tabs.${v}`) }}<template v-if="counts[v] != null"> ({{ counts[v] }})</template>
        </button>
      </div>
    </div>

    <p class="text-sm text-fg-muted">{{ t("cycle.my_trips_note") }}</p>

    <div v-if="pending && !loaded" class="h-56 animate-pulse rounded-panel bg-surface-muted" aria-busy="true" />
    <div
      v-else-if="error && !loaded"
      class="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-border bg-surface p-5"
      role="alert"
    >
      <p class="text-sm text-fg-muted">{{ t("cycle.load_error") }}</p>
      <button type="button" class="text-sm font-bold text-primary-deep underline" @click="refresh()">
        {{ t("legal.common.retry") }}
      </button>
    </div>
    <p v-else-if="!items.length" class="rounded-panel border border-border bg-surface p-5 text-sm text-fg-muted">
      {{ t(`cycle.my_empty.${tab}`) }}
    </p>
    <CustomBookingCard v-for="b in items" v-else :key="b.code" :booking="b" viewer="customer" :cancel="cancel" />
  </section>
</template>

<script setup lang="ts">
// GET tours/my/custom-bookings?tab=upcoming|past|cancelled (`meta.tabs`);
// cancel only before the deposit (`can_cancel`).
import { MY_BOOKING_TABS } from "~/composables/useCustomBookings";

const { t } = useI18n();
const tab = ref<(typeof MY_BOOKING_TABS)[number]>("upcoming");
const { items, counts, loaded, pending, error, refresh } = useCustomBookings("my", tab);
const cancelBooking = useCancelCustomBooking();

async function cancel(code: string, reason: string) {
  await cancelBooking(code, reason);
}
</script>
