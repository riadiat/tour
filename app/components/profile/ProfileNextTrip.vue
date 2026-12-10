<template>
  <!-- Deep-teal hero: content on the start (right) edge, cover on the end.
       Stacks with the cover on top on small screens. -->
  <section
    class="flex flex-col-reverse overflow-hidden rounded-3xl bg-primary-darkest sm:flex-row"
  >
    <div class="flex flex-1 flex-col items-start gap-3 p-6 text-start sm:p-8">
      <span
        class="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
      >
        {{ trip.countdown }}
      </span>

      <h2 class="max-w-xl text-2xl font-bold text-white">{{ trip.title }}</h2>

      <div class="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-white/85">
        <span v-for="(fact, i) in trip.facts" :key="i">{{ fact }}</span>
      </div>

      <p class="text-sm text-white/75">{{ trip.booking }}</p>

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <button
          v-for="(action, i) in trip.actions"
          :key="i"
          type="button"
          class="rounded-xl px-5 py-2.5 text-sm font-semibold transition"
          :class="
            action.primary
              ? 'bg-primary-fill font-bold text-white hover:bg-primary-fill-hover'
              : 'border border-white/50 bg-white/15 text-white hover:bg-white/25'
          "
          @click="onAction(action.key)"
        >
          {{ action.label }}
        </button>
      </div>
    </div>

    <NuxtImg
      :src="trip.image"
      :alt="trip.title"
      width="340"
      height="300"
      format="webp"
      class="h-48 w-full shrink-0 object-cover sm:h-auto sm:w-[280px] lg:w-[340px]"
    />
  </section>
</template>

<script setup lang="ts">
import type { NextTrip } from "~/composables/useProfile";

const props = defineProps<{ trip: NextTrip }>();
const localePath = useLocalePath();
const { downloadCalendar } = useBooking();

// Ticket and cancel both live on the booking page (GET tours/bookings/{code});
// calendar downloads the .ics; guide dials the number (only sent once paid).
function onAction(key?: string) {
  const code = props.trip.code;
  if (!code) return; // Sample data — nothing to act on.
  const page = localePath(`/checkout/confirmed?code=${code}`);
  if (key === "ticket") navigateTo(page);
  else if (key === "cancel") navigateTo(`${page}#booking-cancel`);
  else if (key === "calendar") downloadCalendar(code).catch(() => {});
  else if (key === "guide" && props.trip.guidePhone && !import.meta.server) {
    window.open(`tel:${props.trip.guidePhone}`, "_self");
  }
}
</script>
