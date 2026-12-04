<template>
  <!-- "Before the trip" checklist. Each row pairs an icon + title + hint on the
       start edge with an action button on the end edge. Rows are data-driven so
       the icon, copy keys, and separators stay in sync. Buttons are placeholders
       — wire them to maps / calendar / chat / traveler-details flows later. -->
  <div class="rounded-card border border-border bg-surface p-6 shadow-card">
    <h2 class="mb-2 text-lg font-bold text-fg">{{ t("checkout.confirmed.next.title") }}</h2>

    <ul class="divide-y divide-border">
      <li v-for="row in rows" :key="row.key" class="flex items-center justify-between gap-4 py-4">
        <div class="flex min-w-0 items-center gap-3">
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-surface bg-primary/5 text-primary-deep"
          >
            <AppIcon :path="row.icon" :size="22" />
          </span>
          <div class="min-w-0">
            <p class="text-[15px] font-bold text-fg">
              {{ t(`checkout.confirmed.next.${row.key}_title`) }}
            </p>
            <p class="text-xs text-fg-muted">
              {{ t(`checkout.confirmed.next.${row.key}_desc`) }}
            </p>
          </div>
        </div>

        <button
          type="button"
          class="shrink-0 rounded-control border border-primary px-5 py-2.5 text-sm font-semibold text-primary-deep transition hover:bg-primary/5"
          @click="onAction(row.key)"
        >
          {{ t(`checkout.confirmed.next.${row.key}_cta`) }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import {
  mdiMapMarkerOutline,
  mdiCalendarPlusOutline,
  mdiChatOutline,
  mdiAccountMultipleOutline,
} from "@mdi/js";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking?: BookingDetail | null }>();

const { t } = useI18n();
const { downloadCalendar } = useBooking();

const rows = [
  { key: "meeting", icon: mdiMapMarkerOutline },
  { key: "calendar", icon: mdiCalendarPlusOutline },
  { key: "guide", icon: mdiChatOutline },
  { key: "travelers", icon: mdiAccountMultipleOutline },
] as const;

// Wire the actions we have a backend for; meeting opens the map, calendar
// downloads the .ics. Guide/travelers stay placeholders until their flows land.
function onAction(key: (typeof rows)[number]["key"]) {
  const b = props.booking;
  if (!b) return;
  if (key === "meeting") {
    const link = b.before_trip?.meeting_point?.map_link;
    if (link && !import.meta.server) window.open(link, "_blank", "noopener");
  } else if (key === "calendar") {
    downloadCalendar(b.code);
  } else if (key === "guide") {
    const phone = b.before_trip?.guide?.phone;
    if (phone && !import.meta.server) window.open(`tel:${phone}`, "_self");
  }
}
</script>
